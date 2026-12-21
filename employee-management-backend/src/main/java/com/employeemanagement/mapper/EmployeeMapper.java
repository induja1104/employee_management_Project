package com.employeemanagement.mapper;

import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class EmployeeMapper {

    /**
     * Maps an {@link EmployeesRecord} to an {@link EmployeeResponse}.
     *
     * <p>{@code location} is extracted from {@code meta_data} JSONB.
     * {@code skillIds} defaults to an empty list if null.
     */
    public EmployeeResponse toResponse(EmployeesRecord record) {
        Map<String, Object> meta = record.getMetaData();

        return EmployeeResponse.builder()
                .id(record.getId())
                .employeeCode(record.getEmployeeCode())
                .name(record.getName())
                .email(record.getEmail())
                .phone(record.getPhone())
                .departmentId(record.getDepartmentId())
                .joiningDate(record.getJoiningDate())
                .employmentTypeId(record.getEmploymentTypeId())
                .statusId(record.getStatusId())
                .designationId(record.getDesignationId())
                .skillIds(record.getSkillIds() != null
                        ? record.getSkillIds() : Collections.emptyList())
                .createdOn(record.getCreatedOn())
                .location(meta != null && meta.get("location") != null
                        ? meta.get("location").toString() : null)
                .build();
    }
}
