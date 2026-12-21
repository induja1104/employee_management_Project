package com.employeemanagement.dto.department;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request body for PUT /departments/{id}.
 *
 * <p>PUT semantics — full replace of every editable column. {@code name} and
 * {@code isActive} are mandatory; {@code description} and {@code location}
 * replace the stored values and a {@code null} clears them, because the
 * endpoint always writes a fresh {@code meta_data} map.
 *
 * <p>{@code departmentCode}, {@code createdOn}, and {@code createdBy} are
 * immutable and never accepted in this body.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DepartmentUpdateRequest {

    @NotBlank(message = "Department name is required")
    @Size(max = 150, message = "Department name must not exceed 150 characters")
    private String name;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    /**
     * Active flag. Required — PUT replaces the stored value, so no defaulting.
     */
    @NotNull(message = "isActive is required")
    private Boolean isActive;
}
