package com.employeemanagement.service;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.dto.employee.GetAllEmployeesRequest;
import com.employeemanagement.dto.employee.GetAllEmployeesResponse;

import java.util.List;

public interface EmployeeService {

    EmployeeResponse create(EmployeeCreateRequest request);

    GetAllEmployeesResponse getAll(GetAllEmployeesRequest request);

    List<DropdownOption> getEmploymentTypes();

    List<DropdownOption> getStatuses();

    List<DropdownOption> getSkills();
}
