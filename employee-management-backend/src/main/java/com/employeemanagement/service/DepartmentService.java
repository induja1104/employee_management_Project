package com.employeemanagement.service;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;

public interface DepartmentService {

    DepartmentCreateResponse create(DepartmentCreateRequest request);

    GetAllDepartmentsResponse getAll(GetAllDepartmentsRequest request);
}
