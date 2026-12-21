package com.employeemanagement.dto.department;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request body for POST /departments/all.
 *
 * <p>All fields are optional — posting an empty body returns the first page
 * of active departments sorted by name ascending.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class GetAllDepartmentsRequest {

    // ── Pagination ────────────────────────────────────────────────────────────

    @Min(value = 1, message = "Page must be at least 1")
    @Builder.Default
    private Integer page = 1;

    @Min(value = 1, message = "Page size must be at least 1")
    @Max(value = 500, message = "Page size must not exceed 500")
    @Builder.Default
    private Integer pageSize = 25;

    // ── Filters ───────────────────────────────────────────────────────────────

    @Size(max = 500, message = "Search term must not exceed 500 characters")
    private String search;

    @Builder.Default
    private Boolean includeInactive = false;

    // ── Sorting ───────────────────────────────────────────────────────────────

    @Builder.Default
    private String sortBy = "name";

    @Builder.Default
    private String sortDirection = "ASC";
}
