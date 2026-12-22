package com.employeemanagement.service;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeCreateResponse;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.dto.employee.EmployeeUpdateRequest;
import com.employeemanagement.dto.employee.EmployeeUpdateResponse;
import com.employeemanagement.dto.employee.GetAllEmployeesRequest;
import com.employeemanagement.dto.employee.GetAllEmployeesResponse;

import java.util.List;
import java.util.UUID;

public interface EmployeeService {

    EmployeeCreateResponse create(EmployeeCreateRequest request);

    GetAllEmployeesResponse getAll(GetAllEmployeesRequest request);

    EmployeeResponse getById(UUID id);

    EmployeeUpdateResponse update(UUID id, EmployeeUpdateRequest request);

    List<DropdownOption> getEmploymentTypes();

    List<DropdownOption> getStatuses();

    List<DropdownOption> getSkills();
}
