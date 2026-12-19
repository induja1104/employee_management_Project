package com.employeemanagement.dto.department;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request body for POST /departments.
 *
 * <p>{@code name} is mandatory. {@code description}, {@code location}, and
 * {@code isActive} are optional — the service applies defaults when absent.
 */
public class DepartmentCreateRequest {

    @NotBlank(message = "Department name is required")
    @Size(max = 150, message = "Department name must not exceed 150 characters")
    private String name;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    /**
     * Active flag. When {@code null} the service defaults to {@code true}.
     */
    private Boolean isActive;

    // ── Getters ───────────────────────────────────────────────────────────────

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getLocation() {
        return location;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    // ── Setters ───────────────────────────────────────────────────────────────

    public void setName(String name) {
        this.name = name;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}
