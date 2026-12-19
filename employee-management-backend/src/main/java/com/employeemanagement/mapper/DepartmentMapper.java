package com.employeemanagement.mapper;

import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class DepartmentMapper {

    /**
     * Maps a {@link DepartmentsRecord} to a {@link DepartmentResponse}.
     *
     * <p>{@code description} and {@code location} are extracted from the
     * {@code meta_data} JSONB map as plain string values. If {@code meta_data}
     * is null or the key is absent the field is set to {@code null}.
     */
    public DepartmentResponse toResponse(DepartmentsRecord record) {
        DepartmentResponse response = new DepartmentResponse();

        response.setId(record.getId());
        response.setDepartmentCode(record.getDepartmentCode());
        response.setName(record.getName());
        response.setIsActive(Boolean.TRUE.equals(record.getIsActive()));
        response.setCreatedOn(record.getCreatedOn());

        Map<String, Object> meta = record.getMetaData();
        if (meta != null) {
            Object desc = meta.get("description");
            response.setDescription(desc != null ? desc.toString() : null);

            Object loc = meta.get("location");
            response.setLocation(loc != null ? loc.toString() : null);
        }

        return response;
    }
}
