package com.employeemanagement.service.impl;

import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.handler.EmployeeCreateHandler;
import com.employeemanagement.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeCreateHandler employeeCreateHandler;

    @Override
    public EmployeeResponse create(EmployeeCreateRequest request) {
        log.info("[EmployeeService] create — name='{}' email='{}'",
                request.getName(), request.getEmail());

        EmployeeCreateHandler.CreateEmployeeCommand command =
                EmployeeCreateHandler.CreateEmployeeCommand.builder()
                        .request(request)
                        .build();

        return employeeCreateHandler.execute(command);
    }
}
