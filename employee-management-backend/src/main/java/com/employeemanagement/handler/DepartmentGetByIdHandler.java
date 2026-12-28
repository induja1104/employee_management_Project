package com.employeemanagement.handler;

import com.employeemanagement.dto.department.DepartmentResponse;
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

import java.util.List;
import java.util.UUID;

/**
 * Handles all business logic for fetching a single department by ID.
 *
 * <p>Steps:
 * <ol>
 *   <li>Delegate the primary-key lookup to {@link DepartmentRepository#findById}.</li>
 *   <li>Throw {@link ResourceNotFoundException} when no row matches —
 *       the global exception handler turns this into a 404.</li>
 *   <li>Map the record to a full {@link DepartmentResponse}.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DepartmentGetByIdHandler {

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper     departmentMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class GetDepartmentByIdCommand {
        private final UUID id;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public DepartmentResponse execute(GetDepartmentByIdCommand command) {
        UUID id = command.getId();

        log.info("[DepartmentGetByIdHandler] execute — id={}", id);

        DepartmentsRecord record = departmentRepository.findById(id);

        if (record == null) {
            log.warn("[DepartmentGetByIdHandler] execute — not found id={}", id);
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }

        int employeeCount = departmentRepository
                .countEmployeesByDepartmentIds(List.of(id))
                .getOrDefault(id, 0);

        DepartmentResponse response = departmentMapper.toResponse(record, employeeCount);

        log.info("[DepartmentGetByIdHandler] execute — found id={} code='{}'",
                id, response.getDepartmentCode());

        return response;
    }
}
