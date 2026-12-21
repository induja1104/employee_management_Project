package com.employeemanagement.handler;

import com.employeemanagement.dto.employee.EmployeeResponse;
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

import java.util.UUID;

/**
 * Handles all business logic for fetching a single employee by primary-key UUID.
 *
 * <p>Steps:
 * <ol>
 *   <li>Delegate the primary-key lookup to {@link EmployeeRepository#findById}.</li>
 *   <li>Throw {@link ResourceNotFoundException} when no row matches —
 *       the global exception handler maps this to HTTP 404.</li>
 *   <li>Map the record to a full {@link EmployeeResponse} via
 *       {@link EmployeeMapper#toResponse(EmployeesRecord)}.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EmployeeGetByIdHandler {

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper     employeeMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class GetEmployeeByIdCommand {
        private final UUID id;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public EmployeeResponse execute(GetEmployeeByIdCommand command) {
        UUID id = command.getId();

        log.info("[EmployeeGetByIdHandler] execute — id={}", id);

        EmployeesRecord record = employeeRepository.findById(id);

        if (record == null) {
            log.warn("[EmployeeGetByIdHandler] execute — not found id={}", id);
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }

        EmployeeResponse response = employeeMapper.toResponse(record);

        log.info("[EmployeeGetByIdHandler] execute — found id={} code='{}'",
                id, response.getEmployeeCode());

        return response;
    }
}
