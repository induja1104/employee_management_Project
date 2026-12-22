package com.employeemanagement.handler;

import com.employeemanagement.dto.department.DepartmentPatchRequest;
import com.employeemanagement.dto.department.DepartmentPatchResponse;
import com.employeemanagement.exception.BadRequestException;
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
 * Handles all business logic for partially updating a department by ID.
 *
 * <p>PATCH semantics — only the supplied fields are written:
 * <ol>
 *   <li>Fetch the existing row via {@link DepartmentRepository#findById} —
 *       throw {@link ResourceNotFoundException} when no row matches.</li>
 *   <li>Reject an entirely empty body with {@link BadRequestException}.</li>
 *   <li>Inactive-department guard: an inactive department cannot be edited.
 *       The single legal write against an inactive row is an activation — a
 *       patch that supplies {@code isActive=true} and nothing else. Any other
 *       patch on an inactive row throws {@link DepartmentInactiveException}
 *       (409).</li>
 *   <li>When {@code name} is supplied, run the duplicate name check excluding
 *       the current row; a supplied-but-blank name is rejected as 400.</li>
 *   <li>Merge {@code description} / {@code location} into the stored
 *       {@code meta_data} map — absent fields keep their stored keys; a
 *       supplied blank clears that key (same clearing rule PUT applies).</li>
 *   <li>Update only the supplied mutable columns via a jOOQ
 *       {@code UPDATE ... WHERE id = ?}; immutable columns
 *       ({@code department_code}, {@code created_on}, {@code created_by}) are
 *       never written.</li>
 *   <li>Re-fetch the row and map it to a slim {@code DepartmentPatchResponse}.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DepartmentPatchHandler {

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper     departmentMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class PatchDepartmentCommand {
        private final UUID id;
        private final DepartmentPatchRequest request;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional
    public DepartmentPatchResponse execute(PatchDepartmentCommand command) {
        UUID id = command.getId();
        DepartmentPatchRequest request = command.getRequest();

        boolean hasName        = request.getName()        != null;
        boolean hasDescription = request.getDescription() != null;
        boolean hasLocation    = request.getLocation()    != null;
        boolean hasStatus      = request.getIsActive()     != null;

        log.info("[DepartmentPatchHandler] execute — id={} name={} description={} location={} isActive={}",
                id, hasName, hasDescription, hasLocation, hasStatus);

        // ── Empty patch — nothing to update ──────────────────────────────────
        if (!hasName && !hasDescription && !hasLocation && !hasStatus) {
            throw new BadRequestException(
                    "At least one field must be provided: name, description, location, isActive");
        }

        // ── Fetch existing — 404 when absent ─────────────────────────────────
        DepartmentsRecord existing = departmentRepository.findById(id);

        if (existing == null) {
            log.warn("[DepartmentPatchHandler] execute — not found id={}", id);
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        // ── Inactive guard — activation is the only patch an inactive row accepts ──
        boolean inactive = !Boolean.TRUE.equals(existing.getIsActive());
        boolean pureActivation = !hasName && !hasDescription && !hasLocation
                && hasStatus && Boolean.TRUE.equals(request.getIsActive());

        if (inactive && !pureActivation) {
            log.warn("[DepartmentPatchHandler] execute — edit rejected, inactive id={} code='{}'",
                    id, existing.getDepartmentCode());
            throw new DepartmentInactiveException(
                    "Department is inactive and cannot be edited. Activate it first — code: "
                            + existing.getDepartmentCode());
        }

        // ── Name — trim, reject blank, duplicate check excluding this row ────
        String name = null;
        if (hasName) {
            name = request.getName().trim();
            if (name.isBlank()) {
                throw new BadRequestException("Department name must not be blank when provided");
            }
            if (departmentRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
                throw new DuplicateResourceException(
                        "Department name already exists: " + name);
            }
        }

        // ── Merge meta_data — absent fields keep their stored keys ────────────
        boolean updateMeta = hasDescription || hasLocation;
        Map<String, Object> meta = null;
        if (updateMeta) {
            meta = new HashMap<>();
            Map<String, Object> stored = existing.getMetaData();
            if (stored != null) {
                meta.putAll(stored);
            }
            if (hasDescription) {
                if (request.getDescription().isBlank()) {
                    meta.remove("description");
                } else {
                    meta.put("description", request.getDescription().trim());
                }
            }
            if (hasLocation) {
                if (request.getLocation().isBlank()) {
                    meta.remove("location");
                } else {
                    meta.put("location", request.getLocation().trim());
                }
            }
        }

        // ── Update only the supplied mutable columns ───────────────────────────
        int affected = departmentRepository.patchById(
                id,
                name,        hasName,
                meta,        updateMeta,
                request.getIsActive(),
                OffsetDateTime.now());

        if (affected == 0) {
            log.warn("[DepartmentPatchHandler] execute — row vanished mid-update id={}", id);
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        log.info("[DepartmentPatchHandler] execute — patched id={} code='{}'",
                id, existing.getDepartmentCode());

        // ── Re-fetch and map the refreshed row ────────────────────────────────
        DepartmentsRecord refreshed = departmentRepository.findById(id);
        if (refreshed == null) {
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        return departmentMapper.toPatchResponse(refreshed);
    }
}
