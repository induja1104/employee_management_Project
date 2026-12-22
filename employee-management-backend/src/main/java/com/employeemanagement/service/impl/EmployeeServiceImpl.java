package com.employeemanagement.service.impl;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.EmployeeCreateRequest;
import com.employeemanagement.dto.employee.EmployeeCreateResponse;
import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.dto.employee.EmployeeUpdateRequest;
import com.employeemanagement.dto.employee.EmployeeUpdateResponse;
import com.employeemanagement.dto.employee.GetAllEmployeesRequest;
import com.employeemanagement.dto.employee.GetAllEmployeesResponse;
import com.employeemanagement.handler.EmployeeCreateHandler;
import com.employeemanagement.handler.EmployeeGetAllHandler;
import com.employeemanagement.handler.EmployeeGetByIdHandler;
import com.employeemanagement.handler.EmployeeUpdateHandler;
import com.employeemanagement.mapper.EmployeeMapper;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeCreateHandler  employeeCreateHandler;
    private final EmployeeGetAllHandler  employeeGetAllHandler;
    private final EmployeeGetByIdHandler employeeGetByIdHandler;
    private final EmployeeUpdateHandler employeeUpdateHandler;
    private final EmployeeRepository     employeeRepository;
    private final EmployeeMapper         employeeMapper;

    @Override
    public EmployeeCreateResponse create(EmployeeCreateRequest request) {
        log.info("[EmployeeService] create — name='{}' email='{}'",
                request.getName(), request.getEmail());
        return employeeCreateHandler.execute(
                EmployeeCreateHandler.CreateEmployeeCommand.builder()
                        .request(request)
                        .build());
    }

    @Override
    public GetAllEmployeesResponse getAll(GetAllEmployeesRequest request) {
        log.info("[EmployeeService] getAll — page={} pageSize={} search='{}'",
                request.getPage(), request.getPageSize(), request.getSearch());
        return employeeGetAllHandler.execute(
                EmployeeGetAllHandler.GetAllEmployeesCommand.builder()
                        .request(request).build());
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeResponse getById(UUID id) {
        log.info("[EmployeeService] getById — id={}", id);
        EmployeeGetByIdHandler.GetEmployeeByIdCommand command =
                EmployeeGetByIdHandler.GetEmployeeByIdCommand.builder()
                        .id(id).build();
        EmployeeResponse response = employeeGetByIdHandler.execute(command);
        log.info("[EmployeeService] getById — found id={} code='{}'",
                id, response.getEmployeeCode());
        return response;
    }

    @Override
    @Transactional
    public EmployeeUpdateResponse update(UUID id, EmployeeUpdateRequest request) {
        log.info("[EmployeeService] update — id={} name='{}'", id, request.getName());
        EmployeeUpdateHandler.UpdateEmployeeCommand command =
                EmployeeUpdateHandler.UpdateEmployeeCommand.builder()
                        .id(id).request(request).build();
        EmployeeUpdateResponse response = employeeUpdateHandler.execute(command);
        log.info("[EmployeeService] update — updated id={} code='{}'",
                id, response.getEmployeeCode());
        return response;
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
