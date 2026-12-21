package com.employeemanagement.service.impl;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;
import com.employeemanagement.handler.DepartmentCreateHandler;
import com.employeemanagement.handler.DepartmentGetAllHandler;
import com.employeemanagement.service.DepartmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentCreateHandler  departmentCreateHandler;
    private final DepartmentGetAllHandler  departmentGetAllHandler;

    @Override
    public DepartmentCreateResponse create(DepartmentCreateRequest request) {
        log.info("[DepartmentService] create — name='{}'", request.getName());

        DepartmentCreateHandler.CreateDepartmentCommand command =
                DepartmentCreateHandler.CreateDepartmentCommand.builder()
                        .request(request)
                        .build();

        return departmentCreateHandler.execute(command);
    }

    @Override
    public GetAllDepartmentsResponse getAll(GetAllDepartmentsRequest request) {
        log.info("[DepartmentService] getAll — page={} pageSize={} search='{}'",
                request.getPage(), request.getPageSize(), request.getSearch());

        DepartmentGetAllHandler.GetAllDepartmentsCommand command =
                DepartmentGetAllHandler.GetAllDepartmentsCommand.builder()
                        .request(request)
                        .build();

        return departmentGetAllHandler.execute(command);
    }
}
