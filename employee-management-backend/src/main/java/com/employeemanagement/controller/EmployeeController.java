package com.employeemanagement.controller;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/employees")
@RequiredArgsConstructor
@Slf4j
public class EmployeeController {

    private final EmployeeService employeeService;

    /** GET /employees */
    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> getAll() {
        log.info("[EmployeeController] getAll");
        List<EmployeeResponse> response = employeeService.getAll();
        log.info("[EmployeeController] getAll — returning {} employees", response.size());
        return ResponseEntity.ok(response);
    }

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

    /** POST /employees */
    @PostMapping
    public ResponseEntity<EmployeeResponse> create(
            @Valid @RequestBody EmployeeCreateRequest request) {

        log.info("[EmployeeController] create — name='{}' email='{}'",
                request.getName(), request.getEmail());

        EmployeeResponse response = employeeService.create(request);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.getId())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }
}
