package com.employeemanagement.mapper;

import com.employeemanagement.dto.department.DepartmentCreateResponse;
import com.employeemanagement.dto.department.DepartmentPatchResponse;
import com.employeemanagement.dto.department.DepartmentResponse;
import com.employeemanagement.dto.department.DepartmentUpdateResponse;
import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class DepartmentMapper {

    /**
     * Maps a {@link DepartmentsRecord} to a full {@link DepartmentResponse}.
     *
     * <p>{@code description} and {@code location} are extracted from the
     * {@code meta_data} JSONB column. If {@code meta_data} is null or the key
     * is absent the field is set to {@code null}.
     */
    public DepartmentResponse toResponse(DepartmentsRecord record) {
        return toResponse(record, 0);
    }

    /**
     * Maps a {@link DepartmentsRecord} to a full {@link DepartmentResponse},
     * including the pre-computed {@code employeeCount}.
     */
    public DepartmentResponse toResponse(DepartmentsRecord record, int employeeCount) {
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
                .employeeCount(employeeCount)
                .build();
    }

    /**
     * Maps a {@link DepartmentsRecord} to the slim {@link DepartmentCreateResponse}
     * returned by the POST /departments endpoint.
     *
     * <p>Only server-generated or server-confirmed fields are included.
     * Fields the caller already submitted (description, location) and internal
     * timestamps are omitted.
     */
    public DepartmentCreateResponse toCreateResponse(DepartmentsRecord record) {
        return DepartmentCreateResponse.builder()
                .id(record.getId())
                .departmentCode(record.getDepartmentCode())
                .name(record.getName())
                .isActive(Boolean.TRUE.equals(record.getIsActive()))
                .build();
    }

    /**
     * Maps a {@link DepartmentsRecord} to the slim {@link DepartmentUpdateResponse}
     * returned by the PUT /departments/{id} endpoint.
     *
     * <p>Mirrors {@link #toCreateResponse} — only server-confirmed fields are
     * included. Fields the caller submitted ({@code description}, {@code location})
     * and timestamps ({@code createdOn}) are intentionally omitted.
     */
    public DepartmentUpdateResponse toUpdateResponse(DepartmentsRecord record) {
        return DepartmentUpdateResponse.builder()
                .id(record.getId())
                .departmentCode(record.getDepartmentCode())
                .name(record.getName())
                .isActive(Boolean.TRUE.equals(record.getIsActive()))
                .build();
    }

    /**
     * Maps a {@link DepartmentsRecord} to the slim {@link DepartmentPatchResponse}
     * returned by the PATCH /departments/{id} endpoint.
     *
     * <p>Mirrors {@link #toUpdateResponse} — only server-confirmed fields are
     * included. Fields the caller submitted ({@code description},
     * {@code location}) and timestamps are intentionally omitted.
     */
    public DepartmentPatchResponse toPatchResponse(DepartmentsRecord record) {
        return DepartmentPatchResponse.builder()
                .id(record.getId())
                .departmentCode(record.getDepartmentCode())
                .name(record.getName())
                .isActive(Boolean.TRUE.equals(record.getIsActive()))
                .build();
    }
}
