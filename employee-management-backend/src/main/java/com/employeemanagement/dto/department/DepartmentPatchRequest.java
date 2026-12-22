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
 * <p>PATCH semantics — partial update. Every field is optional and only the
 * supplied fields are written; absent fields keep their stored values. This is
 * the contract behind two callers:
 * <ul>
 *   <li>the edit modal, which sends {@code name}, {@code description}, and
 *       {@code location} only — status never round-trips through the edit form;</li>
 *   <li>the activate/deactivate action, which sends only
 *       {@code {"isActive": true|false}}.</li>
 * </ul>
 *
 * <p>An entirely empty body is rejected by the handler with a 400. When
 * {@code description} or {@code location} is supplied blank the stored
 * {@code meta_data} key is cleared, matching PUT's clearing behaviour for the
 * fields it does write.
 *
 * <p>{@code departmentCode}, {@code createdOn}, and {@code createdBy} are
 * immutable and never accepted in this body.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DepartmentPatchRequest {

    /**
     * Optional rename. When supplied it must be non-blank and is checked for
     * case-insensitive duplicates excluding this department's own row.
     */
    @Size(max = 150, message = "Department name must not exceed 150 characters")
    private String name;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    /**
     * Optional status toggle. Absent leaves {@code is_active} untouched —
     * supplying it is the dedicated activate/deactivate path.
     */
    private Boolean isActive;
}
