package com.employeemanagement.dto.employee;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Slim response returned by the Update Employee endpoint (PUT /employees/{id}).
 *
 * <p>Identical in shape to {@link EmployeeCreateResponse} — the PUT response is
 * the same contract as the POST response.
 *
 * <p>Only server-confirmed fields are included; the caller already knows the
 * values they submitted ({@code email}, {@code phone}, {@code location}), so
 * those are omitted.
 * <ul>
 *   <li>{@code id}            — the employee UUID (echoed for client convenience)</li>
 *   <li>{@code employeeCode}  — unchanged by the update, confirmed here</li>
 *   <li>{@code name}          — trimmed name as actually persisted</li>
 *   <li>{@code joiningDate}   — persisted joining date</li>
 *   <li>{@code department}, {@code employmentType}, {@code status},
 *       {@code skills} — resolved lookup references</li>
 * </ul>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeUpdateResponse {

    private UUID              id;
    private String            employeeCode;
    private String            name;
    private LocalDate         joiningDate;
    private LookupValue       department;
    private LookupValue       employmentType;
    private LookupValue       status;
    private List<LookupValue> skills;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LookupValue {
        private UUID   id;
        private String name;
    }
}
