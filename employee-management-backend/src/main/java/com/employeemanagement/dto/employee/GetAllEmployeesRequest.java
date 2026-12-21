package com.employeemanagement.dto.employee;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Request body for POST /employees/all.
 *
 * <p>All fields are optional — posting an empty body returns the first page
 * of employees sorted by name ascending. The reference/lookup filters
 * ({@code department}, {@code employmentType}, {@code status}, {@code skills})
 * carry list_values / departments UUIDs, matching the {@code LookupValue}
 * shape used in {@link EmployeeResponse}.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class GetAllEmployeesRequest {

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

    /** departments(id) the employee must belong to. */
    private UUID department;

    /** list_values(id) identifying the employment classification. */
    private UUID employmentType;

    /** list_values(id) identifying the employment status. */
    private UUID status;

    /** list_values(id) values the employee's skill_ids must contain (all of them). */
    private List<UUID> skills;

    /** Inclusive lower bound on employees.joining_date. */
    private LocalDate joiningDateFrom;

    /** Inclusive upper bound on employees.joining_date. */
    private LocalDate joiningDateTo;

    /** When true, only employees whose status resolves to "Active". */
    @Builder.Default
    private Boolean activeOnly = false;

    // ── Sorting ──────────────────────────────────────────────────────────────

    /** One of: name, employeeCode, email, phone, department, employmentType, status, joiningDate, createdOn, updatedOn. */
    @Builder.Default
    private String sortBy = "name";

    @Builder.Default
    private String sortDirection = "ASC";
}
