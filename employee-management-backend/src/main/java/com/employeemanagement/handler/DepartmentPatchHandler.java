package com.employeemanagement.handler;

import com.employeemanagement.dto.department.DepartmentPatchRequest;
import com.employeemanagement.dto.department.DepartmentPatchResponse;
import com.employeemanagement.exception.BadRequestException;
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
 * <p>Steps:
 * <ol>
 *   <li>Fetch the existing row via {@link DepartmentRepository#findById} —
 *       throw {@link ResourceNotFoundException} when no row matches.</li>
 *   <li>Validate the optional {@code name}: when present it must not be
 *       blank (blankness cannot be expressed with {@code @NotBlank} on an
 *       optional field, so it is checked here).</li>
 *   <li>Duplicate name check excluding the current row, run only when
 *       {@code name} is present in the body.</li>
 *   <li>Merge the {@code meta_data} map: start from the stored map and apply
 *       only the {@code description} / {@code location} keys that are present
 *       in the request. Absent keys keep their stored values; explicit blank
 *       strings clear the key.</li>
 *   <li>Detect whether anything effectively changed. Nothing is written on a
 *       no-op patch, so {@code updated_on} keeps its stored value.</li>
 *   <li>Apply a targeted jOOQ {@code UPDATE} that sets only the columns the
 *       patch actually touches (plus {@code updated_on}), then re-fetch the
 *       row and map it to the slim response.</li>
 * </ol>
 *
 * <p>Immutable columns ({@code department_code}, {@code created_on},
 * {@code created_by}) are never written.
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

        boolean namePresent        = request.getName()        != null;
        boolean activePresent      = request.getIsActive()    != null;
        boolean descriptionPresent = request.getDescription() != null;
        boolean locationPresent    = request.getLocation()    != null;

        log.info("[DepartmentPatchHandler] execute — id={} namePresent={} activePresent={} "
                        + "descriptionPresent={} locationPresent={}",
                id, namePresent, activePresent, descriptionPresent, locationPresent);

        // ── Fetch existing — 404 when absent ─────────────────────────────────
        DepartmentsRecord existing = departmentRepository.findById(id);

        if (existing == null) {
            log.warn("[DepartmentPatchHandler] execute — not found id={}", id);
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        // ── Present-but-blank name is a semantic 400 ─────────────────────────
        if (namePresent && request.getName().isBlank()) {
            throw new BadRequestException("Department name must not be blank");
        }

        // ── Duplicate name check (only when the patch renames) ────────────────
        if (namePresent
                && departmentRepository.existsByNameIgnoreCaseAndIdNot(request.getName(), id)) {
            throw new DuplicateResourceException(
                    "Department name already exists: " + request.getName().trim());
        }

        // ── Resolve the post-patch values (absent fields keep stored values) ──
        String newName = namePresent
                ? request.getName().trim()
                : existing.getName();

        boolean newActive = activePresent
                ? request.getIsActive()
                : Boolean.TRUE.equals(existing.getIsActive());

        Map<String, Object> mergedMeta = null;
        if (descriptionPresent || locationPresent) {
            Map<String, Object> meta = new HashMap<>();
            Map<String, Object> storedMeta = existing.getMetaData();
            if (storedMeta != null) {
                meta.putAll(storedMeta);
            }
            if (descriptionPresent) {
                if (request.getDescription().isBlank()) {
                    meta.remove("description");   // explicit clear
                } else {
                    meta.put("description", request.getDescription().trim());
                }
            }
            if (locationPresent) {
                if (request.getLocation().isBlank()) {
                    meta.remove("location");       // explicit clear
                } else {
                    meta.put("location", request.getLocation().trim());
                }
            }
            mergedMeta = meta;
        }

        // ── Change detection — a no-op patch writes nothing ───────────────────
        Map<String, Object> storedMetaOrEmpty =
                existing.getMetaData() != null ? existing.getMetaData() : Map.of();

        boolean changed =
                !newName.equals(existing.getName())
                || newActive != Boolean.TRUE.equals(existing.getIsActive())
                || (mergedMeta != null && !mergedMeta.equals(storedMetaOrEmpty));

        if (!changed) {
            log.info("[DepartmentPatchHandler] execute — no-op patch, row untouched id={}", id);
            return departmentMapper.toPatchResponse(existing);
        }

        // ── Targeted update of only the touched columns ───────────────────────
        int affected = departmentRepository.patchById(
                id,
                namePresent ? newName : null,
                activePresent ? newActive : null,
                mergedMeta,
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
