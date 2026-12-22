package com.employeemanagement.controller;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.DepartmentDropdownResponse;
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
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/departments")
@RequiredArgsConstructor
@Slf4j
public class DepartmentController {

    private final DepartmentService departmentService;

    /** POST /departments */
    @PostMapping
    public ResponseEntity<DepartmentCreateResponse> create(
            @Valid @RequestBody DepartmentCreateRequest request) {
        log.info("[DepartmentController] create — name='{}'", request.getName());
        DepartmentCreateResponse response = departmentService.create(request);
        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest().path("/{id}")
                .buildAndExpand(response.getId()).toUri();
        return ResponseEntity.created(location).body(response);
    }

    /** POST /departments/all */
    @PostMapping("/all")
    public ResponseEntity<GetAllDepartmentsResponse> getAll(
            @Valid @RequestBody(required = false) GetAllDepartmentsRequest request) {
        if (request == null) request = GetAllDepartmentsRequest.builder().build();
        log.info("[DepartmentController] getAll — page={} pageSize={} search='{}'",
                request.getPage(), request.getPageSize(), request.getSearch());
        GetAllDepartmentsResponse response = departmentService.getAll(request);
        return ResponseEntity.ok(response);
    }

    /** GET /departments/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<DepartmentResponse> getById(@PathVariable("id") UUID id) {
        log.info("[DepartmentController] getById — id={}", id);
        return ResponseEntity.ok(departmentService.getById(id));
    }

    /** PUT /departments/{id} */
    @PutMapping("/{id}")
    public ResponseEntity<DepartmentUpdateResponse> update(
            @PathVariable("id") UUID id,
            @Valid @RequestBody DepartmentUpdateRequest request) {
        log.info("[DepartmentController] update — id={} name='{}'", id, request.getName());
        return ResponseEntity.ok(departmentService.update(id, request));
    }

    /** PATCH /departments/{id} */
    @PatchMapping("/{id}")
    public ResponseEntity<DepartmentPatchResponse> patch(
            @PathVariable("id") UUID id,
            @Valid @RequestBody DepartmentPatchRequest request) {
        log.info("[DepartmentController] patch — id={} nameSupplied={} isActive={}",
                id, request.getName() != null, request.getIsActive());
        return ResponseEntity.ok(departmentService.patch(id, request));
    }

    /** PATCH /departments/{id}/activate */
    @PatchMapping("/{id}/activate")
    public ResponseEntity<DepartmentPatchResponse> activate(
            @PathVariable("id") UUID id) {
        log.info("[DepartmentController] activate — id={}", id);
        DepartmentPatchRequest request = DepartmentPatchRequest.builder()
                .isActive(true)
                .build();
        return ResponseEntity.ok(departmentService.patch(id, request));
    }

    /** PATCH /departments/{id}/deactivate */
    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<DepartmentPatchResponse> deactivate(
            @PathVariable("id") UUID id) {
        log.info("[DepartmentController] deactivate — id={}", id);
        DepartmentPatchRequest request = DepartmentPatchRequest.builder()
                .isActive(false)
                .build();
        return ResponseEntity.ok(departmentService.patch(id, request));
    }

    /** GET /departments/dropdown */
    @GetMapping("/dropdown")
    public ResponseEntity<List<DepartmentDropdownResponse>> getDropdown() {
        return ResponseEntity.ok(departmentService.getDropdown());
    }
}
