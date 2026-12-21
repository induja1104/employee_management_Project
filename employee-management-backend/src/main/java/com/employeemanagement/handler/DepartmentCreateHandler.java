package com.employeemanagement.handler;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.exception.DuplicateResourceException;
import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import com.employeemanagement.mapper.DepartmentMapper;
import com.employeemanagement.repository.DepartmentRepository;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jooq.exception.DataAccessException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Handles all business logic for creating a department.
 *
 * <p>Steps:
 * <ol>
 *   <li>Trim and check the name — throws {@link DuplicateResourceException}
 *       if a case-insensitive match exists.</li>
 *   <li>Build the {@code meta_data} map from optional description/location.</li>
 *   <li>Generate the next {@code DEPT-NNN} code using a numeric MAX query.</li>
 *   <li>Attempt INSERT via {@link DepartmentRepository#insert}, which runs in
 *       its own {@code REQUIRES_NEW} transaction.</li>
 *   <li>Retry up to {@value MAX_CODE_RETRIES} times if the
 *       {@code uq_departments_department_code} constraint fires (concurrent race).
 *       Any other {@link DataAccessException} is re-thrown immediately.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DepartmentCreateHandler {

    private static final int MAX_CODE_RETRIES = 3;

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper     departmentMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class CreateDepartmentCommand {
        private final DepartmentCreateRequest request;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional
    public DepartmentCreateResponse execute(CreateDepartmentCommand command) {
        DepartmentCreateRequest request = command.getRequest();
        String name = request.getName().trim();

        log.info("[DepartmentCreateHandler] execute — name='{}'", name);

        // ── Duplicate name check ──────────────────────────────────────────────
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

        // ── Insert with retry on code collision only ──────────────────────────
        for (int attempt = 1; attempt <= MAX_CODE_RETRIES; attempt++) {
            String code = generateNextCode();
            DepartmentsRecord record = buildRecord(name, code, isActive, meta);
            try {
                DepartmentsRecord saved = departmentRepository.insert(record);
                log.info("[DepartmentCreateHandler] created — code='{}' id={}", code, saved.getId());
                return departmentMapper.toCreateResponse(saved);
            } catch (DataAccessException ex) {
                if (isDepartmentCodeConstraintViolation(ex) && attempt < MAX_CODE_RETRIES) {
                    log.warn("[DepartmentCreateHandler] code collision on '{}', retrying (attempt {})", code, attempt);
                    continue;
                }
                throw ex;
            }
        }

        throw new IllegalStateException(
                "Failed to generate a unique department code after " + MAX_CODE_RETRIES + " attempts");
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private String generateNextCode() {
        int next = departmentRepository.findMaxDepartmentCodeSequence() + 1;
        return String.format("DEPT-%03d", next);
    }

    private DepartmentsRecord buildRecord(String name, String code,
                                          boolean isActive, Map<String, Object> meta) {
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
