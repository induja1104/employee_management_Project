package com.employeemanagement.dto.department;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Slim response returned by the Update Department endpoint (PUT /departments/{id}).
 *
 * <p>Only the server-confirmed fields are included — the caller already knows
 * the values they submitted ({@code description}, {@code location}), so those
 * are omitted. {@code createdOn} is irrelevant to an update.
 *
 * <ul>
 *   <li>{@code id}             — the department UUID (echoed for client convenience)</li>
 *   <li>{@code departmentCode} — unchanged by the update, confirmed here</li>
 *   <li>{@code name}           — trimmed name as actually persisted</li>
 *   <li>{@code isActive}       — persisted active state</li>
 * </ul>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentUpdateResponse {

    private UUID    id;
    private String  departmentCode;
    private String  name;
    private boolean isActive;
}
