package com.employeemanagement.dto.department;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Slim response returned by the Patch Department endpoint (PATCH /departments/{id}).
 *
 * <p>Only server-confirmed fields are included. When the patch changes at
 * least one field, {@code updatedOn} carries the new last-modified timestamp;
 * when the patch is a no-op it carries the unchanged stored timestamp.
 *
 * <ul>
 *   <li>{@code id}             — the department UUID (echoed for client convenience)</li>
 *   <li>{@code departmentCode} — immutable, confirmed unchanged here</li>
 *   <li>{@code name}           — persisted name after applying the patch</li>
 *   <li>{@code isActive}       — persisted active state after applying the patch</li>
 *   <li>{@code updatedOn}      — last-modified timestamp of the row</li>
 * </ul>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentPatchResponse {

    private UUID           id;
    private String         departmentCode;
    private String         name;
    private boolean        isActive;
    private OffsetDateTime updatedOn;
}
