package com.employeemanagement.service.impl;

import com.employeemanagement.dto.department.DepartmentCreateRequest;
import com.employeemanagement.dto.department.DepartmentDropdownResponse;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.handler.DepartmentCreateHandler;
import com.employeemanagement.repository.DepartmentRepository;
import com.employeemanagement.service.DepartmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentCreateHandler departmentCreateHandler;
    private final DepartmentRepository    departmentRepository;

    @Override
    public DepartmentResponse create(DepartmentCreateRequest request) {
        log.info("[DepartmentService] create — name='{}'", request.getName());

        DepartmentCreateHandler.CreateDepartmentCommand command =
                DepartmentCreateHandler.CreateDepartmentCommand.builder()
                        .request(request)
                        .build();

        return departmentCreateHandler.execute(command);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentDropdownResponse> getDropdown() {
        return departmentRepository.findAllActiveForDropdown().stream()
                .map(r -> DepartmentDropdownResponse.builder()
                        .id(r.getId())
                        .name(r.getName())
                        .build())
                .collect(Collectors.toList());
    }
}
