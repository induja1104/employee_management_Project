package com.employeemanagement.dto.department;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Response body for Department API endpoints.
 *
 * <p>{@code description} and {@code location} are surfaced as flat fields
 * extracted from the {@code meta_data} JSONB column by the mapper.
 * The raw {@code meta_data} map is intentionally not exposed.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DepartmentResponse {

    private UUID           id;
    private String         departmentCode;
    private String         name;
    private String         description;
    private String         location;
    private boolean        isActive;
    private OffsetDateTime createdOn;
    private int            employeeCount;
}
