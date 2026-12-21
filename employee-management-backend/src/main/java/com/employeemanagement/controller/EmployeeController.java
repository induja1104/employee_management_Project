package com.employeemanagement.controller;

import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeDropdownResponse;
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

@RestController
@RequestMapping("/employees")
@RequiredArgsConstructor
@Slf4j
public class EmployeeController {

    private final EmployeeService employeeService;

    /**
     * GET /employees/dropdown-options
     * Returns all active Employment Types, Statuses, Designations, and Skills
     * needed to populate the employee form dropdowns.
     */
    @GetMapping("/dropdown-options")
    public ResponseEntity<EmployeeDropdownResponse> getDropdownOptions() {
        log.info("[EmployeeController] getDropdownOptions");
        EmployeeDropdownResponse response = employeeService.getDropdownOptions();
        log.info("[EmployeeController] getDropdownOptions — employmentTypes={} statuses={} designations={} skills={}",
                response.getEmploymentTypes().size(),
                response.getStatuses().size(),
                response.getDesignations().size(),
                response.getSkills().size());
        return ResponseEntity.ok(response);
    }

    /**
     * POST /employees
     * Creates a new employee.
     *
     * @param request validated request body
     * @return 201 Created with the new employee in the body and a
     *         {@code Location} header pointing to {@code /employees/{id}}
     */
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
