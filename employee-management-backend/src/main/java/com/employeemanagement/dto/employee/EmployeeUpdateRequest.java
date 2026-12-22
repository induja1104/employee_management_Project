package com.employeemanagement.dto.employee;

import com.fasterxml.jackson.annotation.JsonInclude;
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
 * Request body for PUT /employees/{id}.
 *
 * <p>PUT semantics — full replace of every editable column. {@code name},
 * {@code departmentId}, and {@code joiningDate} are mandatory; the remaining
 * fields replace the stored values and a {@code null} clears them, because
 * the endpoint always writes fresh {@code skill_ids} and {@code meta_data}
 * values.
 *
 * <p>{@code email} is immutable and deliberately absent from this body —
 * it cannot be changed after create. {@code employeeCode}, {@code createdOn},
 * and {@code createdBy} are likewise immutable and never accepted here.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeUpdateRequest {

    @NotBlank(message = "Employee name is required")
    @Size(max = 150, message = "Employee name must not exceed 150 characters")
    private String name;

    @Size(max = 50, message = "Phone must not exceed 50 characters")
    private String phone;

    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    @NotNull(message = "Joining date is required")
    private LocalDate joiningDate;

    private UUID employmentTypeId;

    private UUID statusId;

    private UUID designationId;

    /** UUIDs of skills from {@code list_values}. Absent becomes an empty array. */
    private List<UUID> skillIds;

    /** Office or remote location. Stored in {@code meta_data}. */
    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;
}
