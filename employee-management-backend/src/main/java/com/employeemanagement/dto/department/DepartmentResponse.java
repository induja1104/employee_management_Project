package com.employeemanagement.dto.department;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Response body for Department API endpoints.
 *
 * <p>{@code description} and {@code location} are surfaced as flat fields
 * extracted from the {@code meta_data} JSONB column by the mapper.
 * The raw {@code meta_data} map is intentionally not exposed.
 */
public class DepartmentResponse {

    private UUID           id;
    private String         departmentCode;
    private String         name;
    private String         description;
    private String         location;
    private boolean        isActive;
    private OffsetDateTime createdOn;

    // ── Getters ───────────────────────────────────────────────────────────────

    public UUID getId() {
        return id;
    }

    public String getDepartmentCode() {
        return departmentCode;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getLocation() {
        return location;
    }

    public boolean isIsActive() {
        return isActive;
    }

    public OffsetDateTime getCreatedOn() {
        return createdOn;
    }

    // ── Setters ───────────────────────────────────────────────────────────────

    public void setId(UUID id) {
        this.id = id;
    }

    public void setDepartmentCode(String departmentCode) {
        this.departmentCode = departmentCode;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setIsActive(boolean isActive) {
        this.isActive = isActive;
    }

    public void setCreatedOn(OffsetDateTime createdOn) {
        this.createdOn = createdOn;
    }
}
