package com.employeemanagement.dto.department;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request body for PATCH /departments/{id}.
 *
 * <p>PATCH semantics — partial update. Every field is optional and a field
 * that is absent ({@code null}) leaves the stored value untouched:
 *
 * <ul>
 *   <li>{@code name}        — when present, replaces the stored name. Must not
 *                             be blank or exceed 150 characters.</li>
 *   <li>{@code description} — when present, replaces the stored description.
 *                             An explicit blank / empty string clears it.</li>
 *   <li>{@code location}    — when present, replaces the stored location.
 *                             An explicit blank / empty string clears it.</li>
 *   <li>{@code isActive}    — when present, replaces the stored active flag.</li>
 * </ul>
 *
 * <p>{@code departmentCode}, {@code createdOn}, and {@code createdBy} are
 * immutable and never accepted in this body. {@code updatedOn} is refreshed
 * only when at least one field effectively changes.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DepartmentPatchRequest {

    @Size(min = 1, message = "Department name must not be blank")
    @Size(max = 150, message = "Department name must not exceed 150 characters")
    private String name;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    /**
     * Active flag. Optional — {@code null} keeps the stored value.
     */
    private Boolean isActive;
}
