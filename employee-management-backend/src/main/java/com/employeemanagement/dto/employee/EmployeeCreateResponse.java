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
 * Slim response returned by the Create Employee endpoint (POST /employees).
 *
 * <p>Identical in shape to {@link EmployeeUpdateResponse}, so create and
 * update callers can rely on the same contract.
 *
 * <p>Only the fields the caller could not have known before the request are
 * included:
 * <ul>
 *   <li>{@code id}            — server-generated UUID, used to build the Location header</li>
 *   <li>{@code employeeCode}  — server-generated code (e.g. EMP-004)</li>
 *   <li>{@code name}          — trimmed name as actually persisted</li>
 *   <li>{@code joiningDate}   — persisted joining date</li>
 *   <li>{@code department}, {@code employmentType}, {@code status},
 *       {@code skills} — resolved lookup references</li>
 * </ul>
 *
 * <p>Fields the caller already submitted ({@code email}, {@code phone},
 * {@code location}) are intentionally omitted.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeCreateResponse {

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
