package com.employeemanagement.service;

import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeDropdownResponse;
import com.employeemanagement.dto.employee.EmployeeResponse;

public interface EmployeeService {

    EmployeeResponse create(EmployeeCreateRequest request);

    EmployeeDropdownResponse getDropdownOptions();
}
