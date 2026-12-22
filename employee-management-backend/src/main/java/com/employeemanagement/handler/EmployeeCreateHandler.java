package com.employeemanagement.handler;

import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeCreateResponse;
import com.employeemanagement.exception.DuplicateResourceException;
import com.employeemanagement.exception.InvalidReferenceException;
import com.employeemanagement.exception.ResourceNotFoundException;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import com.employeemanagement.mapper.EmployeeMapper;
import com.employeemanagement.repository.EmployeeRepository;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jooq.exception.DataAccessException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Handles all business logic for creating an employee.
 *
 * <p>Steps:
 * <ol>
 *   <li>Trim name, lowercase email.</li>
 *   <li>Duplicate email check → {@link DuplicateResourceException}.</li>
 *   <li>Department existence check → {@link ResourceNotFoundException}.</li>
 *   <li>Lookup UUID validation (employmentTypeId, statusId, designationId,
 *       skillIds) → {@link InvalidReferenceException}.</li>
 *   <li>Build {@code meta_data} from optional location.</li>
 *   <li>Generate {@code EMP-NNN} code and INSERT with retry on code collision.</li>
 *   <li>Email index violation on concurrent race → {@link DuplicateResourceException}.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EmployeeCreateHandler {

    private static final int MAX_CODE_RETRIES = 3;

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper     employeeMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class CreateEmployeeCommand {
        private final EmployeeCreateRequest request;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional
    public EmployeeCreateResponse execute(CreateEmployeeCommand command) {
        EmployeeCreateRequest request = command.getRequest();

        String name  = request.getName().trim();
        String email = request.getEmail().trim().toLowerCase();

        log.info("[EmployeeCreateHandler] execute — name='{}' email='{}'", name, email);

        // ── Duplicate email check ──────────────────────────────────────────────
        if (employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException(
                    "Employee email already exists: " + email);
        }

        // ── Department existence check ─────────────────────────────────────────
        if (!employeeRepository.existsActiveDepartmentById(request.getDepartmentId())) {
            throw new ResourceNotFoundException(
                    "Department not found: " + request.getDepartmentId());
        }

        // ── Lookup-value validation ────────────────────────────────────────────
        List<UUID> skillIds = (request.getSkillIds() != null)
                ? request.getSkillIds() : Collections.emptyList();

        Set<UUID> toValidate = new HashSet<>();
        if (request.getEmploymentTypeId() != null) toValidate.add(request.getEmploymentTypeId());
        if (request.getStatusId()         != null) toValidate.add(request.getStatusId());
        if (request.getDesignationId()    != null) toValidate.add(request.getDesignationId());
        toValidate.addAll(skillIds);

        if (!toValidate.isEmpty()) {
            Set<UUID> invalid = employeeRepository.findInvalidListValueIds(toValidate);
            if (!invalid.isEmpty()) {
                List<String> invalidStrings = new ArrayList<>();
                for (UUID id : invalid) invalidStrings.add(id.toString());
                Collections.sort(invalidStrings);
                throw new InvalidReferenceException(
                        "The following lookup UUIDs were not found in list_values: "
                                + invalidStrings);
            }
        }

        // ── Build meta_data ────────────────────────────────────────────────────
        Map<String, Object> meta = new HashMap<>();
        if (request.getLocation() != null && !request.getLocation().isBlank()) {
            meta.put("location", request.getLocation().trim());
        }

        // ── Insert with retry on code collision ────────────────────────────────
        for (int attempt = 1; attempt <= MAX_CODE_RETRIES; attempt++) {
            String code = generateNextCode();
            EmployeesRecord record = buildRecord(
                    name, email, request.getPhone(), request.getDepartmentId(),
                    request.getJoiningDate(), request.getEmploymentTypeId(),
                    request.getStatusId(), request.getDesignationId(),
                    skillIds, meta, code);
            try {
                EmployeesRecord saved = employeeRepository.insert(record);
                log.info("[EmployeeCreateHandler] created — code='{}' id={}", code, saved.getId());
                return employeeMapper.toCreateResponse(saved);
            } catch (DataAccessException ex) {
                if (isEmailIndexViolation(ex)) {
                    throw new DuplicateResourceException(
                            "Employee email already exists: " + email);
                }
                if (isEmployeeCodeConstraintViolation(ex) && attempt < MAX_CODE_RETRIES) {
                    log.warn("[EmployeeCreateHandler] code collision on '{}', retrying (attempt {})",
                            code, attempt);
                    continue;
                }
                throw ex;
            }
        }

        throw new IllegalStateException(
                "Failed to generate a unique employee code after " + MAX_CODE_RETRIES + " attempts");
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private String generateNextCode() {
        int next = employeeRepository.findMaxEmployeeCodeSequence() + 1;
        return String.format("EMP-%03d", next);
    }

    private EmployeesRecord buildRecord(String name, String email, String phone,
                                        UUID departmentId, LocalDate joiningDate,
                                        UUID employmentTypeId, UUID statusId,
                                        UUID designationId, List<UUID> skillIds,
                                        Map<String, Object> meta, String code) {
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

    private boolean isEmailIndexViolation(DataAccessException ex) {
        Throwable cause = ex;
        while (cause != null) {
            String msg = cause.getMessage();
            if (msg != null && msg.contains("uq_idx_employees_email_lower")) return true;
            cause = cause.getCause();
        }
        return false;
    }

    private boolean isEmployeeCodeConstraintViolation(DataAccessException ex) {
        Throwable cause = ex;
        while (cause != null) {
            String msg = cause.getMessage();
            if (msg != null && msg.contains("uq_employees_employee_code")) return true;
            cause = cause.getCause();
        }
        return false;
    }
}
