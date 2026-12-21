package com.employeemanagement.service;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeResponse;

import java.util.List;

public interface EmployeeService {

    EmployeeResponse create(EmployeeCreateRequest request);

    List<DropdownOption> getEmploymentTypes();

    List<DropdownOption> getDesignations();

    List<DropdownOption> getStatuses();

    List<DropdownOption> getSkills();
}
