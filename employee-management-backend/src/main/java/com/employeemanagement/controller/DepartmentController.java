package com.employeemanagement.controller;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.DepartmentPatchRequest;
import com.employeemanagement.dto.department.DepartmentPatchResponse;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.dto.department.DepartmentUpdateRequest;
import com.employeemanagement.dto.department.DepartmentUpdateResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;
import com.employeemanagement.service.DepartmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.UUID;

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

    /**
     * Returns a single department by its primary key.
     *
     * @param id department UUID from the path
     * @return 200 OK with the full department, or 404 when the id is unknown
     */
    @GetMapping("/{id}")
    public ResponseEntity<DepartmentResponse> getById(@PathVariable("id") UUID id) {

        log.info("[DepartmentController] getById — id={}", id);

        DepartmentResponse response = departmentService.getById(id);

        log.info("[DepartmentController] getById — returning code='{}'",
                response.getDepartmentCode());

        return ResponseEntity.ok(response);
    }

    /**
     * Fully replaces the editable fields of a department (PUT semantics).
     *
     * <p>{@code name} and {@code isActive} are required in the body;
     * {@code description} and {@code location} replace the stored values
     * (omitting them clears the previous content). Server-generated fields
     * ({@code departmentCode}, {@code createdOn}, {@code createdBy}) are never
     * modified and {@code updatedOn} is always refreshed.
     *
     * @param id      department UUID from the path
     * @param request validated full-replace request body
     * @return 200 OK with the updated department, 404 when the id is unknown,
     *         or 409 when the new name already belongs to another department
     */
    @PutMapping("/{id}")
    public ResponseEntity<DepartmentUpdateResponse> update(
            @PathVariable("id") UUID id,
            @Valid @RequestBody DepartmentUpdateRequest request) {

        log.info("[DepartmentController] update — id={} name='{}'",
                id, request.getName());

        DepartmentUpdateResponse response = departmentService.update(id, request);

        log.info("[DepartmentController] update — updated code='{}'",
                response.getDepartmentCode());

        return ResponseEntity.ok(response);
    }

    /**
     * Partially updates the editable fields of a department (PATCH semantics).
     *
     * <p>Only fields present in the body are applied; omitted fields keep their
     * stored values. {@code name}, {@code description}, {@code location}, and
     * {@code isActive} are patchable. Server-generated fields
     * ({@code departmentCode}, {@code createdOn}, {@code createdBy}) are never
     * modified. {@code updatedOn} is refreshed only when the patch effectively
     * changes at least one field; a no-op patch returns the unchanged row.
     *
     * @param id      department UUID from the path
     * @param request optional-field patch body (an empty body is a valid no-op)
     * @return 200 OK with the patched department, 404 when the id is unknown,
     *         409 when the new name already belongs to another department, or
     *         400 when a present field fails validation
     */
    @PatchMapping("/{id}")
    public ResponseEntity<DepartmentPatchResponse> patch(
            @PathVariable("id") UUID id,
            @Valid @RequestBody(required = false) DepartmentPatchRequest request) {

        if (request == null) {
            request = DepartmentPatchRequest.builder().build();
        }

        log.info("[DepartmentController] patch — id={} fields: name={} isActive={} "
                        + "description={} location={}",
                id,
                request.getName() != null,
                request.getIsActive() != null,
                request.getDescription() != null,
                request.getLocation() != null);

        DepartmentPatchResponse response = departmentService.patch(id, request);

        log.info("[DepartmentController] patch — patched id={} code='{}' active={}",
                response.getId(), response.getDepartmentCode(), response.isActive());

        return ResponseEntity.ok(response);
    }
}
