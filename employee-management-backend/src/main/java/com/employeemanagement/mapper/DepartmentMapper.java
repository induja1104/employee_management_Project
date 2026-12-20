package com.employeemanagement.mapper;

import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class DepartmentMapper {

    /**
     * Maps a {@link DepartmentsRecord} to a {@link DepartmentResponse}.
     *
     * <p>{@code description} and {@code location} are extracted from the
     * {@code meta_data} JSONB map. If {@code meta_data} is null or the key
     * is absent the field is set to {@code null}.
     */
    public DepartmentResponse toResponse(DepartmentsRecord record) {
        Map<String, Object> meta = record.getMetaData();

        return DepartmentResponse.builder()
                .id(record.getId())
                .departmentCode(record.getDepartmentCode())
                .name(record.getName())
                .isActive(Boolean.TRUE.equals(record.getIsActive()))
                .createdOn(record.getCreatedOn())
                .description(meta != null && meta.get("description") != null
                        ? meta.get("description").toString() : null)
                .location(meta != null && meta.get("location") != null
                        ? meta.get("location").toString() : null)
                .build();
    }
}
