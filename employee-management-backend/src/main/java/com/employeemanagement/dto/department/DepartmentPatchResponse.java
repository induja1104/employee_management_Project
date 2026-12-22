package com.employeemanagement.dto.department;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Slim response returned by the Patch Department endpoint (PATCH /departments/{id}).
 *
 * <p>Mirrors {@link DepartmentUpdateResponse} — only server-confirmed fields
 * are included. Fields the caller submitted ({@code description},
 * {@code location}) and timestamps are omitted.
 *
 * <ul>
 *   <li>{@code id}             — the department UUID (echoed for client convenience)</li>
 *   <li>{@code departmentCode} — unchanged by the patch, confirmed here</li>
 *   <li>{@code name}           — trimmed name as actually persisted</li>
 *   <li>{@code isActive}       — persisted active state after the patch</li>
 * </ul>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentPatchResponse {

    private UUID    id;
    private String  departmentCode;
    private String  name;
    private boolean isActive;
}
