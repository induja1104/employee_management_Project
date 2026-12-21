package com.employeemanagement.service.impl;

import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeDropdownResponse;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.handler.EmployeeCreateHandler;
import com.employeemanagement.mapper.EmployeeMapper;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeCreateHandler employeeCreateHandler;
    private final EmployeeRepository    employeeRepository;
    private final EmployeeMapper        employeeMapper;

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

    @Override
    @Transactional(readOnly = true)
    public EmployeeDropdownResponse getDropdownOptions() {
        log.info("[EmployeeService] getDropdownOptions");

        return EmployeeDropdownResponse.builder()
                .employmentTypes(employeeRepository.findActiveOptionsByListName("Employment Type"))
                .statuses(employeeRepository.findActiveOptionsByListName("Employee Status"))
                .designations(employeeRepository.findActiveOptionsByListName("Designation"))
                .skills(employeeRepository.findActiveOptionsByListName("Skill"))
                .build();
    }
}
