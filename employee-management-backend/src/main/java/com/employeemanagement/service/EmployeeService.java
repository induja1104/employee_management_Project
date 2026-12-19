package com.employeemanagement.service;

import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.exception.DuplicateResourceException;
import com.employeemanagement.exception.InvalidReferenceException;
import com.employeemanagement.exception.ResourceNotFoundException;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import com.employeemanagement.mapper.EmployeeMapper;
import com.employeemanagement.repository.EmployeeRepository;
import org.jooq.exception.DataAccessException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class EmployeeService {

    private static final int MAX_CODE_RETRIES = 3;

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper     employeeMapper;

    public EmployeeService(EmployeeRepository employeeRepository,
                           EmployeeMapper employeeMapper) {
        this.employeeRepository = employeeRepository;
        this.employeeMapper     = employeeMapper;
    }

    // ── Create ────────────────────────────────────────────────────────────────

    /**
     * Creates a new employee.
     *
     * <p>Steps:
     * <ol>
     *   <li>Trim the name and lowercase+trim the email.</li>
     *   <li>Check the email case-insensitively — throws
     *       {@link DuplicateResourceException} immediately if a match exists.</li>
     *   <li>Validate the department ID exists and is active — throws
     *       {@link ResourceNotFoundException} if not.</li>
     *   <li>Validate {@code employmentTypeId}, {@code statusId},
     *       {@code designationId}, and every UUID in {@code skillIds} against
     *       {@code list_values} — throws {@link InvalidReferenceException} (400)
     *       if any are not found.</li>
     *   <li>Build the {@code meta_data} map from the optional {@code location}
     *       field.</li>
     *   <li>Normalise {@code skillIds}: default to an empty list when absent.</li>
     *   <li>Generate the next {@code EMP-NNN} code using a numeric MAX query.</li>
     *   <li>Attempt the INSERT via {@code EmployeeRepository.insert()}, which
     *       runs in its own {@code REQUIRES_NEW} transaction so that a constraint
     *       violation fully rolls back that attempt without leaving the calling
     *       context in an aborted-transaction state.</li>
     *   <li>If the INSERT fails with a {@code uq_employees_employee_code}
     *       constraint violation (concurrent request race), retry up to
     *       {@value MAX_CODE_RETRIES} times with a fresh code. If the INSERT
     *       fails with the {@code uq_idx_employees_email_lower} index violation
     *       (concurrent duplicate-email race), re-throws as
     *       {@link DuplicateResourceException} (409). Any other
     *       {@link DataAccessException} is re-thrown immediately.</li>
     * </ol>
     *
     * @param request the validated create request
     * @return the persisted employee as a response DTO
     * @throws DuplicateResourceException  if the email already exists
     * @throws ResourceNotFoundException   if the department ID does not exist or
     *                                     is inactive
     * @throws InvalidReferenceException   if any lookup UUID is not found in
     *                                     {@code list_values}
     */
    public EmployeeResponse create(EmployeeCreateRequest request) {

        String name  = request.getName().trim();
        String email = request.getEmail().trim().toLowerCase();

        // ── Duplicate email check — not retried ───────────────────────────────
        if (employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException(
                    "Employee email already exists: " + email);
        }

        // ── Department existence check ────────────────────────────────────────
        if (!employeeRepository.existsActiveDepartmentById(request.getDepartmentId())) {
            throw new ResourceNotFoundException(
                    "Department not found: " + request.getDepartmentId());
        }

        // ── Lookup-value validation ───────────────────────────────────────────
        // Collect all non-null single-value lookup UUIDs and every UUID in
        // skillIds into one set, then validate them in a single query.
        Set<UUID> toValidate = new HashSet<>();
        if (request.getEmploymentTypeId() != null) {
            toValidate.add(request.getEmploymentTypeId());
        }
        if (request.getStatusId() != null) {
            toValidate.add(request.getStatusId());
        }
        if (request.getDesignationId() != null) {
            toValidate.add(request.getDesignationId());
        }
        List<UUID> skillIds = (request.getSkillIds() != null)
                ? request.getSkillIds()
                : Collections.emptyList();
        toValidate.addAll(skillIds);

        if (!toValidate.isEmpty()) {
            Set<UUID> invalid = employeeRepository.findInvalidListValueIds(toValidate);
            if (!invalid.isEmpty()) {
                // Build a stable, sorted list of invalid UUIDs for a clear message.
                List<String> invalidStrings = new ArrayList<>();
                for (UUID id : invalid) {
                    invalidStrings.add(id.toString());
                }
                Collections.sort(invalidStrings);
                throw new InvalidReferenceException(
                        "The following lookup UUIDs were not found in list_values: "
                                + invalidStrings);
            }
        }

        // ── Build meta_data ───────────────────────────────────────────────────
        Map<String, Object> meta = new HashMap<>();
        if (request.getLocation() != null && !request.getLocation().isBlank()) {
            meta.put("location", request.getLocation().trim());
        }

        // ── Insert with retry on employee_code collision only ─────────────────
        for (int attempt = 1; attempt <= MAX_CODE_RETRIES; attempt++) {
            String code = generateNextCode();
            EmployeesRecord record = buildRecord(
                    name, email, request.getPhone(), request.getDepartmentId(),
                    request.getJoiningDate(), request.getEmploymentTypeId(),
                    request.getStatusId(), request.getDesignationId(),
                    skillIds, meta, code);
            try {
                EmployeesRecord saved = employeeRepository.insert(record);
                return employeeMapper.toResponse(saved);
            } catch (DataAccessException ex) {
                if (isEmailIndexViolation(ex)) {
                    throw new DuplicateResourceException(
                            "Employee email already exists: " + email);
                }
                if (isEmployeeCodeConstraintViolation(ex) && attempt < MAX_CODE_RETRIES) {
                    continue;
                }
                throw ex;
            }
        }

        // Unreachable — loop always returns or rethrows before this point.
        throw new IllegalStateException(
                "Failed to generate a unique employee code after " + MAX_CODE_RETRIES + " attempts");
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private String generateNextCode() {
        int next = employeeRepository.findMaxEmployeeCodeSequence() + 1;
        return String.format("EMP-%03d", next);
    }

    private EmployeesRecord buildRecord(String name,
                                        String email,
                                        String phone,
                                        UUID departmentId,
                                        LocalDate joiningDate,
                                        UUID employmentTypeId,
                                        UUID statusId,
                                        UUID designationId,
                                        List<UUID> skillIds,
                                        Map<String, Object> meta,
                                        String code) {
        OffsetDateTime now = OffsetDateTime.now();
        EmployeesRecord record = new EmployeesRecord();
        record.setId(UUID.randomUUID());
        record.setEmployeeCode(code);
        record.setName(name);
        record.setEmail(email);
        record.setPhone(phone);
        record.setDepartmentId(departmentId);
        record.setJoiningDate(joiningDate);
        record.setEmploymentTypeId(employmentTypeId);
        record.setStatusId(statusId);
        record.setDesignationId(designationId);
        record.setSkillIds(skillIds);
        record.setMetaData(meta);
        record.setCreatedBy(null);
        record.setUpdatedBy(null);
        record.setCreatedOn(now);
        record.setUpdatedOn(now);
        return record;
    }

    /**
     * Returns {@code true} when the exception was caused by the
     * {@code uq_idx_employees_email_lower} unique index — a concurrent
     * duplicate-email race that slipped past the pre-check.
     */
    private boolean isEmailIndexViolation(DataAccessException ex) {
        Throwable cause = ex;
        while (cause != null) {
            String msg = cause.getMessage();
            if (msg != null && msg.contains("uq_idx_employees_email_lower")) {
                return true;
            }
            cause = cause.getCause();
        }
        return false;
    }

    /**
     * Returns {@code true} only when the exception was caused by the
     * {@code uq_employees_employee_code} unique constraint.
     */
    private boolean isEmployeeCodeConstraintViolation(DataAccessException ex) {
        Throwable cause = ex;
        while (cause != null) {
            String msg = cause.getMessage();
            if (msg != null && msg.contains("uq_employees_employee_code")) {
                return true;
            }
            cause = cause.getCause();
        }
        return false;
    }
}
