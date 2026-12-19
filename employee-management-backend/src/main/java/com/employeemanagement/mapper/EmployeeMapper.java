package com.employeemanagement.mapper;

import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Map;

@Component
public class EmployeeMapper {

    /**
     * Maps an {@link EmployeesRecord} to an {@link EmployeeResponse}.
     *
     * <p>{@code location} is extracted from the {@code meta_data} JSONB map as
     * a plain string value. If {@code meta_data} is null or the key is absent
     * the field is set to {@code null}.
     *
     * <p>{@code skillIds} is passed through directly from the record; it is
     * never null because the column defaults to {@code []}.
     */
    public EmployeeResponse toResponse(EmployeesRecord record) {
        EmployeeResponse response = new EmployeeResponse();

        response.setId(record.getId());
        response.setEmployeeCode(record.getEmployeeCode());
        response.setName(record.getName());
        response.setEmail(record.getEmail());
        response.setPhone(record.getPhone());
        response.setDepartmentId(record.getDepartmentId());
        response.setJoiningDate(record.getJoiningDate());
        response.setEmploymentTypeId(record.getEmploymentTypeId());
        response.setStatusId(record.getStatusId());
        response.setDesignationId(record.getDesignationId());
        response.setSkillIds(record.getSkillIds() != null
                ? record.getSkillIds()
                : Collections.emptyList());
        response.setCreatedOn(record.getCreatedOn());

        Map<String, Object> meta = record.getMetaData();
        if (meta != null) {
            Object loc = meta.get("location");
            response.setLocation(loc != null ? loc.toString() : null);
        }

        return response;
    }
}
