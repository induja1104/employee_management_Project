package com.employeemanagement.service;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;

public interface DepartmentService {

    DepartmentResponse create(DepartmentCreateRequest request);

    GetAllDepartmentsResponse getAll(GetAllDepartmentsRequest request);
}
