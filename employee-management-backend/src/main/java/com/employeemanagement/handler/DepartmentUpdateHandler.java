package com.employeemanagement.handler;

import com.employeemanagement.dto.department.DepartmentUpdateRequest;
import com.employeemanagement.dto.department.DepartmentUpdateResponse;
import com.employeemanagement.exception.DepartmentInactiveException;
import com.employeemanagement.exception.DuplicateResourceException;
import com.employeemanagement.exception.ResourceNotFoundException;
import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import com.employeemanagement.mapper.DepartmentMapper;
import com.employeemanagement.repository.DepartmentRepository;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Handles all business logic for fully replacing a department by ID.
 *
 * <p>Steps:
 * <ol>
 *   <li>Fetch the existing row via {@link DepartmentRepository#findById} —
 *       throw {@link ResourceNotFoundException} when no row matches.</li>
 *   <li>Duplicate name check excluding the current row, so renaming to the
 *       same value in different casing stays legal.</li>
 *   <li>Rebuild the {@code meta_data} map from the request body (full replace).</li>
 *   <li>Update the mutable columns via a jOOQ {@code UPDATE ... WHERE id = ?}.
 *       Immutable columns ({@code department_code}, {@code created_on},
 *       {@code created_by}) are never written.</li>
 *   <li>Re-fetch the row and map it to a full {@link DepartmentResponse}.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DepartmentUpdateHandler {

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper     departmentMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class UpdateDepartmentCommand {
        private final UUID id;
        private final DepartmentUpdateRequest request;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional
    public DepartmentUpdateResponse execute(UpdateDepartmentCommand command) {
        UUID id = command.getId();
        DepartmentUpdateRequest request = command.getRequest();
        String name = request.getName().trim();

        log.info("[DepartmentUpdateHandler] execute — id={} name='{}'", id, name);

        // ── Fetch existing — 404 when absent ─────────────────────────────────
        DepartmentsRecord existing = departmentRepository.findById(id);

        if (existing == null) {
            log.warn("[DepartmentUpdateHandler] execute — not found id={}", id);
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        // ── Inactive guard — PUT is an edit; edits are legal only when active ──
        if (!Boolean.TRUE.equals(existing.getIsActive())) {
            log.warn("[DepartmentUpdateHandler] execute — edit rejected, inactive id={} code='{}'",
                    id, existing.getDepartmentCode());
            throw new DepartmentInactiveException(
                    "Department is inactive and cannot be edited. Activate it first — code: "
                            + existing.getDepartmentCode());
        }

        // ── Duplicate name check excluding this row ───────────────────────────
        if (departmentRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new DuplicateResourceException(
                    "Department name already exists: " + name);
        }

        // ── Rebuild meta_data (full replace) ───────────────────────────────────
        Map<String, Object> meta = new HashMap<>();
        if (request.getDescription() != null && !request.getDescription().isBlank()) {
            meta.put("description", request.getDescription().trim());
        }
        if (request.getLocation() != null && !request.getLocation().isBlank()) {
            meta.put("location", request.getLocation().trim());
        }

        // ── Update mutable columns ────────────────────────────────────────────
        int affected = departmentRepository.updateById(
                id,
                name,
                request.getIsActive(),
                meta,
                OffsetDateTime.now());

        if (affected == 0) {
            log.warn("[DepartmentUpdateHandler] execute — row vanished mid-update id={}", id);
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        log.info("[DepartmentUpdateHandler] execute — updated id={} code='{}'",
                id, existing.getDepartmentCode());

        // ── Re-fetch and map the refreshed row ────────────────────────────────
        DepartmentsRecord refreshed = departmentRepository.findById(id);
        if (refreshed == null) {
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        return departmentMapper.toUpdateResponse(refreshed);
    }
}
