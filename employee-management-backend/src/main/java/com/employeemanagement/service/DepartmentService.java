package com.employeemanagement.service;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentDropdownResponse;
import com.employeemanagement.dto.department.DepartmentResponse;

import java.util.List;

public interface DepartmentService {

    DepartmentResponse create(DepartmentCreateRequest request);

    List<DepartmentDropdownResponse> getDropdown();
}
