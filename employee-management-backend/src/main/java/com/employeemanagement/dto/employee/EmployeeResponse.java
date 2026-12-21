package com.employeemanagement.dto.employee;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Response body for Employee API endpoints.
 *
 * <p>{@code location} is surfaced as a flat field extracted from the
 * {@code meta_data} JSONB column by the mapper.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeResponse {

    private UUID           id;
    private String         employeeCode;
    private String         name;
    private String         email;
    private String         phone;
    private UUID           departmentId;
    private LocalDate      joiningDate;
    private UUID           employmentTypeId;
    private UUID           statusId;
    private UUID           designationId;
    private List<UUID>     skillIds;
    private String         location;
    private OffsetDateTime createdOn;
}
