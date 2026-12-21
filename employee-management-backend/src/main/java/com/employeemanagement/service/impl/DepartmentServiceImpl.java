package com.employeemanagement.service.impl;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.handler.DepartmentCreateHandler;
import com.employeemanagement.service.DepartmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentCreateHandler departmentCreateHandler;

    @Override
    public DepartmentResponse create(DepartmentCreateRequest request) {
        log.info("[DepartmentService] create — name='{}'", request.getName());

        DepartmentCreateHandler.CreateDepartmentCommand command =
                DepartmentCreateHandler.CreateDepartmentCommand.builder()
                        .request(request)
                        .build();

        return departmentCreateHandler.execute(command);
    }
}
