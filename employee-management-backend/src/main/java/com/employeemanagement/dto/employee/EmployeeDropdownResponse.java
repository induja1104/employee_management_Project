package com.employeemanagement.dto.employee;

import lombok.Builder;
import lombok.Value;

import java.util.List;

/**
 * Response body for GET /employees/dropdown-options.
 *
 * Groups every active dropdown list needed by the employee form.
 * Each entry is a lightweight { id, name } pair from list_values.
 */
@Value
@Builder
public class EmployeeDropdownResponse {

    List<DropdownOption> employmentTypes;
    List<DropdownOption> statuses;
    List<DropdownOption> designations;
    List<DropdownOption> skills;

    @Value
    @Builder
    public static class DropdownOption {
        java.util.UUID id;
        String         name;
    }
}
