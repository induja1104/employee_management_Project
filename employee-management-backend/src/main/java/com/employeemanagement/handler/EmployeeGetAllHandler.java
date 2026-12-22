package com.employeemanagement.handler;

import com.employeemanagement.dto.employee.GetAllEmployeesRequest;
import com.employeemanagement.dto.employee.GetAllEmployeesResponse;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import com.employeemanagement.mapper.EmployeeMapper;
import com.employeemanagement.repository.EmployeeRepository;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Handles all business logic for the paginated employee list.
 *
 * <p>Steps:
 * <ol>
 *   <li>Delegate filtered + paginated query to {@link EmployeeRepository#findAll}.</li>
 *   <li>Get the total match count via {@link EmployeeRepository#countAll}.</li>
 *   <li>Map each record to an {@link EmployeeResponse} via
 *       {@link EmployeeMapper#toResponseList(List)}.</li>
 *   <li>Build pagination metadata and return the envelope.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EmployeeGetAllHandler {

    private static final int DEFAULT_PAGE_SIZE = 25;

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper     employeeMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class GetAllEmployeesCommand {
        private final GetAllEmployeesRequest request;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public GetAllEmployeesResponse execute(GetAllEmployeesCommand command) {
        GetAllEmployeesRequest request = command.getRequest();

        int page     = request.getPage()     == null ? 1                : request.getPage();
        int pageSize = request.getPageSize() == null ? DEFAULT_PAGE_SIZE : request.getPageSize();

        log.info("[EmployeeGetAllHandler] execute — page={} pageSize={} search='{}' department={} employmentType={} status={} skills={} activeOnly={}",
                page, pageSize, request.getSearch(), request.getDepartment(),
                request.getEmploymentType(), request.getStatus(),
                request.getSkills(), request.getActiveOnly());

        List<EmployeesRecord> rows = employeeRepository.findAll(request);
        int totalCount           = employeeRepository.countAll(request);

        List<EmployeeResponse> employees = employeeMapper.toResponseList(rows);

        int totalPages = pageSize > 0 ? (int) Math.ceil((double) totalCount / pageSize) : 0;

        GetAllEmployeesResponse response = GetAllEmployeesResponse.builder()
                .employees(employees)
                .totalCount(totalCount)
                .currentPage(page)
                .pageSize(pageSize)
                .totalPages(totalPages)
                .hasNextPage(page < totalPages)
                .hasPreviousPage(page > 1)
                .build();

        log.info("[EmployeeGetAllHandler] execute — returning {} of {} employees",
                employees.size(), totalCount);

        return response;
    }
}
