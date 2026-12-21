package com.employeemanagement.service.impl;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.DepartmentPatchRequest;
import com.employeemanagement.dto.department.DepartmentPatchResponse;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.dto.department.DepartmentUpdateRequest;
import com.employeemanagement.dto.department.DepartmentUpdateResponse;
import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.dto.department.GetAllDepartmentsResponse;
import com.employeemanagement.handler.DepartmentCreateHandler;
import com.employeemanagement.handler.DepartmentGetAllHandler;
import com.employeemanagement.handler.DepartmentGetByIdHandler;
import com.employeemanagement.handler.DepartmentPatchHandler;
import com.employeemanagement.handler.DepartmentUpdateHandler;
import com.employeemanagement.service.DepartmentService;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentCreateHandler   departmentCreateHandler;
    private final DepartmentGetAllHandler   departmentGetAllHandler;
    private final DepartmentGetByIdHandler departmentGetByIdHandler;
    private final DepartmentUpdateHandler  departmentUpdateHandler;
    private final DepartmentPatchHandler   departmentPatchHandler;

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

    @Override
    @Transactional(readOnly = true)
    public DepartmentResponse getById(UUID id) {
        log.info("[DepartmentService] getById — id={}", id);

        DepartmentGetByIdHandler.GetDepartmentByIdCommand command =
                DepartmentGetByIdHandler.GetDepartmentByIdCommand.builder()
                        .id(id)
                        .build();

        DepartmentResponse response = departmentGetByIdHandler.execute(command);

        log.info("[DepartmentService] getById — found id={} code='{}'",
                id, response.getDepartmentCode());

        return response;
    }

    @Override
    @Transactional
    public DepartmentUpdateResponse update(UUID id, DepartmentUpdateRequest request) {
        log.info("[DepartmentService] update — id={} name='{}'", id, request.getName());

        DepartmentUpdateHandler.UpdateDepartmentCommand command =
                DepartmentUpdateHandler.UpdateDepartmentCommand.builder()
                        .id(id)
                        .request(request)
                        .build();

        DepartmentUpdateResponse response = departmentUpdateHandler.execute(command);

        log.info("[DepartmentService] update — updated id={} code='{}'",
                id, response.getDepartmentCode());

        return response;
    }

    @Override
    @Transactional
    public DepartmentPatchResponse patch(UUID id, DepartmentPatchRequest request) {
        log.info("[DepartmentService] patch — id={} namePresent={} activePresent={} "
                        + "descriptionPresent={} locationPresent={}",
                id,
                request.getName() != null,
                request.getIsActive() != null,
                request.getDescription() != null,
                request.getLocation() != null);

        DepartmentPatchHandler.PatchDepartmentCommand command =
                DepartmentPatchHandler.PatchDepartmentCommand.builder()
                        .id(id)
                        .request(request)
                        .build();

        DepartmentPatchResponse response = departmentPatchHandler.execute(command);

        log.info("[DepartmentService] patch — patched id={} code='{}'",
                id, response.getDepartmentCode());

        return response;
    }
}
