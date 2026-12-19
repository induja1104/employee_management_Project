package com.employeemanagement.service;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.exception.DuplicateResourceException;
import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import com.employeemanagement.mapper.DepartmentMapper;
import com.employeemanagement.repository.DepartmentRepository;
import org.jooq.exception.DataAccessException;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class DepartmentService {

    private static final int MAX_CODE_RETRIES = 3;

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper     departmentMapper;

    public DepartmentService(DepartmentRepository departmentRepository,
                             DepartmentMapper departmentMapper) {
        this.departmentRepository = departmentRepository;
        this.departmentMapper     = departmentMapper;
    }

    // ── Create ────────────────────────────────────────────────────────────────

    /**
     * Creates a new department.
     *
     * <p>Steps:
     * <ol>
     *   <li>Trim and check the name — throws {@link DuplicateResourceException}
     *       immediately if a case-insensitive match exists. This is a business
     *       rule violation and is never retried.</li>
     *   <li>Build the {@code meta_data} map from optional description/location.</li>
     *   <li>Generate the next {@code DEPT-NNN} code using a numeric MAX query.</li>
     *   <li>Attempt the INSERT via {@code DepartmentRepository.insert()}, which
     *       runs in its own {@code REQUIRES_NEW} transaction so that a constraint
     *       violation fully rolls back that attempt without leaving the calling
     *       context in an aborted-transaction state.</li>
     *   <li>If the INSERT fails with a {@code uq_departments_department_code}
     *       constraint violation (concurrent request race), retry up to
     *       {@value MAX_CODE_RETRIES} times with a fresh code. Any other
     *       {@link DataAccessException} is re-thrown immediately.</li>
     * </ol>
     *
     * <p>No {@code @Transactional} annotation is needed here because the only
     * write operation is delegated to the repository's {@code REQUIRES_NEW}
     * transaction. The name-existence check is a plain read.
     *
     * @param request the validated create request
     * @return the persisted department as a response DTO
     * @throws DuplicateResourceException if the department name already exists
     */
    public DepartmentResponse create(DepartmentCreateRequest request) {

        String name = request.getName().trim();

        // ── Duplicate name check — not retried ───────────────────────────────
        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException(
                    "Department name already exists: " + name);
        }

        // ── Build meta_data ───────────────────────────────────────────────────
        Map<String, Object> meta = new HashMap<>();
        if (request.getDescription() != null && !request.getDescription().isBlank()) {
            meta.put("description", request.getDescription().trim());
        }
        if (request.getLocation() != null && !request.getLocation().isBlank()) {
            meta.put("location", request.getLocation().trim());
        }

        boolean isActive = request.getIsActive() == null || request.getIsActive();

        // ── Insert with retry on department_code collision only ───────────────
        for (int attempt = 1; attempt <= MAX_CODE_RETRIES; attempt++) {
            String code = generateNextCode();
            DepartmentsRecord record = buildRecord(name, code, isActive, meta);
            try {
                DepartmentsRecord saved = departmentRepository.insert(record);
                return departmentMapper.toResponse(saved);
            } catch (DataAccessException ex) {
                if (isDepartmentCodeConstraintViolation(ex) && attempt < MAX_CODE_RETRIES) {
                    // Concurrent request took this code.
                    // The REQUIRES_NEW transaction in the repository has already
                    // been rolled back cleanly, so the next attempt starts fresh.
                    continue;
                }
                throw ex;
            }
        }

        // Unreachable — loop always returns or rethrows before this point.
        throw new IllegalStateException(
                "Failed to generate a unique department code after " + MAX_CODE_RETRIES + " attempts");
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private String generateNextCode() {
        int next = departmentRepository.findMaxDepartmentCodeSequence() + 1;
        return String.format("DEPT-%03d", next);
    }

    private DepartmentsRecord buildRecord(String name,
                                          String code,
                                          boolean isActive,
                                          Map<String, Object> meta) {
        OffsetDateTime now = OffsetDateTime.now();
        DepartmentsRecord record = new DepartmentsRecord();
        record.setId(UUID.randomUUID());
        record.setDepartmentCode(code);
        record.setName(name);
        record.setIsActive(isActive);
        record.setMetaData(meta);
        record.setCreatedBy(null);
        record.setUpdatedBy(null);
        record.setCreatedOn(now);
        record.setUpdatedOn(now);
        return record;
    }

    /**
     * Returns {@code true} only when the exception was caused by the
     * {@code uq_departments_department_code} unique constraint.
     * Duplicate name violations ({@link DuplicateResourceException}) are thrown
     * before any INSERT attempt and never reach this method.
     */
    private boolean isDepartmentCodeConstraintViolation(DataAccessException ex) {
        Throwable cause = ex;
        while (cause != null) {
            String msg = cause.getMessage();
            if (msg != null && msg.contains("uq_departments_department_code")) {
                return true;
            }
            cause = cause.getCause();
        }
        return false;
    }
}
