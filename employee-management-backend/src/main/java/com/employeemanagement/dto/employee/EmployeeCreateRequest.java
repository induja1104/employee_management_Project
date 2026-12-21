package com.employeemanagement.dto.employee;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Request body for POST /employees.
 *
 * <p>Required: {@code name}, {@code email}, {@code departmentId}, {@code joiningDate}.
 * Optional: {@code phone}, {@code employmentTypeId}, {@code statusId},
 * {@code designationId}, {@code skillIds}, {@code location}.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeCreateRequest {

    @NotBlank(message = "Employee name is required")
    @Size(max = 150, message = "Employee name must not exceed 150 characters")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    private String email;

    @Size(max = 50, message = "Phone must not exceed 50 characters")
    private String phone;

    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    @NotNull(message = "Joining date is required")
    private LocalDate joiningDate;

    private UUID employmentTypeId;

    private UUID statusId;

    private UUID designationId;

    /** UUIDs of skills from {@code list_values}. Defaults to empty list when absent. */
    private List<UUID> skillIds;

    /** Office or remote location. Stored in {@code meta_data}. */
    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;
}
