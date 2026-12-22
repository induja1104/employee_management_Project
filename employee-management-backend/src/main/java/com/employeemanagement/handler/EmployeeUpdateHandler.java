package com.employeemanagement.handler;

import com.employeemanagement.dto.employee.EmployeeUpdateRequest;
import com.employeemanagement.dto.employee.EmployeeUpdateResponse;
import com.employeemanagement.exception.InvalidReferenceException;
import com.employeemanagement.exception.ResourceNotFoundException;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import com.employeemanagement.mapper.EmployeeMapper;
import com.employeemanagement.repository.EmployeeRepository;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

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
 * Handles all business logic for fully replacing an employee by ID.
 *
 * <p>Steps:
 * <ol>
 *   <li>Fetch the existing row via {@link EmployeeRepository#findById} —
 *       throw {@link ResourceNotFoundException} when no row matches.</li>
 *   <li>Department existence check → {@link ResourceNotFoundException}.</li>
 *   <li>Lookup UUID validation (employmentTypeId, statusId, designationId,
 *       skillIds) → {@link InvalidReferenceException}.</li>
 *   <li>Rebuild the {@code meta_data} map from the request body (full replace).</li>
 *   <li>Update the mutable columns via a jOOQ {@code UPDATE ... WHERE id = ?}.
 *       Immutable columns ({@code email}, {@code employee_code},
 *       {@code created_on}, {@code created_by}) are never written.</li>
 *   <li>Re-fetch the row and map it to a slim {@link EmployeeUpdateResponse}
 *       — the same contract the POST /employees endpoint returns.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EmployeeUpdateHandler {

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper     employeeMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class UpdateEmployeeCommand {
        private final UUID id;
        private final EmployeeUpdateRequest request;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional
    public EmployeeUpdateResponse execute(UpdateEmployeeCommand command) {
        UUID id = command.getId();
        EmployeeUpdateRequest request = command.getRequest();
        String name = request.getName().trim();

        log.info("[EmployeeUpdateHandler] execute — id={} name='{}'", id, name);

        // ── Fetch existing — 404 when absent ─────────────────────────────────
        EmployeesRecord existing = employeeRepository.findById(id);

        if (existing == null) {
            log.warn("[EmployeeUpdateHandler] execute — not found id={}", id);
            throw new ResourceNotFoundException("Employee not found with id: " + id);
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
                for (UUID invalidId : invalid) invalidStrings.add(invalidId.toString());
                Collections.sort(invalidStrings);
                throw new InvalidReferenceException(
                        "The following lookup UUIDs were not found in list_values: "
                                + invalidStrings);
            }
        }

        // ── Rebuild meta_data (full replace) ───────────────────────────────────
        Map<String, Object> meta = new HashMap<>();
        if (request.getLocation() != null && !request.getLocation().isBlank()) {
            meta.put("location", request.getLocation().trim());
        }

        // ── Update mutable columns ────────────────────────────────────────────
        int affected = employeeRepository.updateById(
                id,
                name,
                request.getPhone(),
                request.getDepartmentId(),
                request.getJoiningDate(),
                request.getEmploymentTypeId(),
                request.getStatusId(),
                request.getDesignationId(),
                skillIds,
                meta,
                OffsetDateTime.now());

        if (affected == 0) {
            log.warn("[EmployeeUpdateHandler] execute — row vanished mid-update id={}", id);
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }

        log.info("[EmployeeUpdateHandler] execute — updated id={} code='{}'",
                id, existing.getEmployeeCode());

        // ── Re-fetch and map the refreshed row ────────────────────────────────
        EmployeesRecord refreshed = employeeRepository.findById(id);
        if (refreshed == null) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }

        return employeeMapper.toUpdateResponse(refreshed);
    }
}
