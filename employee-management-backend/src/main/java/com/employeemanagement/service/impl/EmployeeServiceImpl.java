package com.employeemanagement.service.impl;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.EmployeeCreateRequest;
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
        return employeeCreateHandler.execute(
                EmployeeCreateHandler.CreateEmployeeCommand.builder()
                        .request(request)
                        .build());
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAll() {
        log.info("[EmployeeService] getAll");
        return employeeMapper.toResponseList(employeeRepository.findAll());
    }

    @Override
    @Transactional(readOnly = true)
    public List<DropdownOption> getEmploymentTypes() {
        return employeeRepository.findActiveOptionsByListName("Employment Type");
    }

    @Override
    @Transactional(readOnly = true)
    public List<DropdownOption> getStatuses() {
        return employeeRepository.findActiveOptionsByListName("Employee Status");
    }

    @Override
    @Transactional(readOnly = true)
    public List<DropdownOption> getSkills() {
        return employeeRepository.findActiveOptionsByListName("Skill");
    }
}
