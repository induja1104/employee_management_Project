package com.employeemanagement.controller;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;
import com.employeemanagement.service.DepartmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

@RestController
@RequestMapping("/departments")
@RequiredArgsConstructor
@Slf4j
public class DepartmentController {

    private final DepartmentService departmentService;

    /**
     * Creates a new department.
     *
     * @param request validated request body
     * @return 201 Created with the new department in the body and a
     *         {@code Location} header pointing to {@code /departments/{id}}
     */
    @PostMapping
    public ResponseEntity<DepartmentCreateResponse> create(
            @Valid @RequestBody DepartmentCreateRequest request) {

        log.info("[DepartmentController] create — name='{}'", request.getName());

        DepartmentCreateResponse response = departmentService.create(request);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.getId())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }

    /**
     * Returns a paginated, filtered list of departments.
     *
     * <p>The request body is optional — posting an empty body returns the
     * first page of active departments sorted by name ascending.
     *
     * @param request optional pagination / filter / sort parameters
     * @return 200 OK with the paginated envelope
     */
    @PostMapping("/all")
    public ResponseEntity<GetAllDepartmentsResponse> getAll(
            @Valid @RequestBody(required = false) GetAllDepartmentsRequest request) {

        if (request == null) {
            request = GetAllDepartmentsRequest.builder().build();
        }

        log.info("[DepartmentController] getAll — page={} pageSize={} search='{}' includeInactive={}",
                request.getPage(), request.getPageSize(),
                request.getSearch(), request.getIncludeInactive());

        GetAllDepartmentsResponse response = departmentService.getAll(request);

        log.info("[DepartmentController] getAll — returning {} of {} departments",
                response.getDepartments().size(), response.getTotalCount());

        return ResponseEntity.ok(response);
    }
}
