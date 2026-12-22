package com.employeemanagement.controller;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeCreateResponse;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.dto.employee.EmployeeUpdateRequest;
import com.employeemanagement.dto.employee.EmployeeUpdateResponse;
import com.employeemanagement.dto.employee.GetAllEmployeesRequest;
import com.employeemanagement.dto.employee.GetAllEmployeesResponse;
import com.employeemanagement.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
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
@RequestMapping("/employees")
@RequiredArgsConstructor
@Slf4j
public class EmployeeController {

    private final EmployeeService employeeService;

    /** GET /employees/dropdown/employment-types */
    @GetMapping("/dropdown/employment-types")
    public ResponseEntity<List<DropdownOption>> getEmploymentTypes() {
        return ResponseEntity.ok(employeeService.getEmploymentTypes());
    }

    /** GET /employees/dropdown/statuses */
    @GetMapping("/dropdown/statuses")
    public ResponseEntity<List<DropdownOption>> getStatuses() {
        return ResponseEntity.ok(employeeService.getStatuses());
    }

    /** GET /employees/dropdown/skills */
    @GetMapping("/dropdown/skills")
    public ResponseEntity<List<DropdownOption>> getSkills() {
        return ResponseEntity.ok(employeeService.getSkills());
    }

    /** GET /employees/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<EmployeeResponse> getById(@PathVariable("id") UUID id) {
        log.info("[EmployeeController] getById — id={}", id);
        return ResponseEntity.ok(employeeService.getById(id));
    }

    /** POST /employees/all */
    @PostMapping("/all")
    public ResponseEntity<GetAllEmployeesResponse> getAll(
            @Valid @RequestBody(required = false) GetAllEmployeesRequest request) {
        if (request == null) request = GetAllEmployeesRequest.builder().build();
        log.info("[EmployeeController] getAll — page={} pageSize={} search='{}'",
                request.getPage(), request.getPageSize(), request.getSearch());
        GetAllEmployeesResponse response = employeeService.getAll(request);
        return ResponseEntity.ok(response);
    }

    /** PUT /employees/{id} */
    @PutMapping("/{id}")
    public ResponseEntity<EmployeeUpdateResponse> update(
            @PathVariable("id") UUID id,
            @Valid @RequestBody EmployeeUpdateRequest request) {
        log.info("[EmployeeController] update — id={} name='{}'", id, request.getName());
        return ResponseEntity.ok(employeeService.update(id, request));
    }

    /** POST /employees */
    @PostMapping
    public ResponseEntity<EmployeeCreateResponse> create(
            @Valid @RequestBody EmployeeCreateRequest request) {

        log.info("[EmployeeController] create — name='{}' email='{}'",
                request.getName(), request.getEmail());

        EmployeeCreateResponse response = employeeService.create(request);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.getId())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }
}
