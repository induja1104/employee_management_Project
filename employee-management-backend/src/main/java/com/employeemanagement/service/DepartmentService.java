package com.employeemanagement.service;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentResponse;

public interface DepartmentService {

    DepartmentResponse create(DepartmentCreateRequest request);
}
