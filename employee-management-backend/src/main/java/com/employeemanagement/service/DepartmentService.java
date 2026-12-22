package com.employeemanagement.service;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.DepartmentDropdownResponse;
import com.employeemanagement.dto.department.DepartmentPatchRequest;
import com.employeemanagement.dto.department.DepartmentPatchResponse;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.dto.department.DepartmentUpdateRequest;
import com.employeemanagement.dto.department.DepartmentUpdateResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;

import java.util.List;
import java.util.UUID;

public interface DepartmentService {

    DepartmentCreateResponse create(DepartmentCreateRequest request);

    GetAllDepartmentsResponse getAll(GetAllDepartmentsRequest request);

    DepartmentResponse getById(UUID id);

    DepartmentUpdateResponse update(UUID id, DepartmentUpdateRequest request);

    DepartmentPatchResponse patch(UUID id, DepartmentPatchRequest request);

    List<DepartmentDropdownResponse> getDropdown();
}
