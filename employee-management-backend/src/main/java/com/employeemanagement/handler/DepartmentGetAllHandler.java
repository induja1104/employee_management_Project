package com.employeemanagement.handler;

import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;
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
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Handles all business logic for the paginated department list.
 *
 * <p>Steps:
 * <ol>
 *   <li>Delegate filtered + paginated query to {@link DepartmentRepository#findAll}.</li>
 *   <li>Get the total match count via {@link DepartmentRepository#countAll}.</li>
 *   <li>Map each record to a {@link DepartmentResponse}.</li>
 *   <li>Build pagination metadata and return the envelope.</li>
 * </ol>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DepartmentGetAllHandler {

    private static final int DEFAULT_PAGE_SIZE = 25;

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper     departmentMapper;

    // ── Command ───────────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class GetAllDepartmentsCommand {
        private final GetAllDepartmentsRequest request;
    }

    // ── Execute ───────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public GetAllDepartmentsResponse execute(GetAllDepartmentsCommand command) {
        GetAllDepartmentsRequest request = command.getRequest();

        int page     = request.getPage()     == null ? 1                : request.getPage();
        int pageSize = request.getPageSize() == null ? DEFAULT_PAGE_SIZE : request.getPageSize();

        log.info("[DepartmentGetAllHandler] execute — page={} pageSize={} search='{}' includeInactive={}",
                page, pageSize, request.getSearch(), request.getIncludeInactive());

        List<DepartmentsRecord> rows = departmentRepository.findAll(request);
        int totalCount               = departmentRepository.countAll(request);

        // Batch-fetch employee counts for every department on this page in one query.
        Set<UUID> deptIds = rows.stream()
                .map(DepartmentsRecord::getId)
                .collect(Collectors.toSet());
        Map<UUID, Integer> empCounts = departmentRepository.countEmployeesByDepartmentIds(deptIds);

        List<DepartmentResponse> departments = rows.stream()
                .map(r -> departmentMapper.toResponse(r, empCounts.getOrDefault(r.getId(), 0)))
                .toList();

        int totalPages = pageSize > 0 ? (int) Math.ceil((double) totalCount / pageSize) : 0;

        GetAllDepartmentsResponse response = GetAllDepartmentsResponse.builder()
                .departments(departments)
                .totalCount(totalCount)
                .currentPage(page)
                .pageSize(pageSize)
                .totalPages(totalPages)
                .hasNextPage(page < totalPages)
                .hasPreviousPage(page > 1)
                .build();

        log.info("[DepartmentGetAllHandler] execute — returning {} of {} departments",
                departments.size(), totalCount);

        return response;
    }
}
