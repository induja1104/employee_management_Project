package com.employeemanagement.dto.department;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Slim response returned by the Create Department endpoint (POST /departments).
 *
 * <p>Only the fields the caller could not have known before the request are
 * included:
 * <ul>
 *   <li>{@code id}             — server-generated UUID, used to build the Location header</li>
 *   <li>{@code departmentCode} — server-generated code (e.g. DEPT-004)</li>
 *   <li>{@code name}           — trimmed name as actually persisted</li>
 *   <li>{@code isActive}       — persisted active state</li>
 * </ul>
 *
 * <p>Fields the caller already submitted ({@code description}, {@code location})
 * and internal timestamps ({@code createdOn}) are intentionally omitted.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentCreateResponse {

    private UUID    id;
    private String  departmentCode;
    private String  name;
    private boolean isActive;
}
