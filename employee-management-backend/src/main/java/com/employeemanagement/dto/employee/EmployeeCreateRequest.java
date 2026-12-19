package com.employeemanagement.dto.employee;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Request body for POST /employees.
 *
 * <p>Required fields: {@code name}, {@code email}, {@code departmentId},
 * {@code joiningDate}.
 *
 * <p>Optional fields: {@code phone}, {@code employmentTypeId}, {@code statusId},
 * {@code designationId}, {@code skillIds}, {@code location}.
 *
 * <p>{@code skillIds} defaults to an empty list when absent.
 * {@code location} is stored inside the {@code meta_data} JSONB column.
 */
public class EmployeeCreateRequest {

    @NotBlank(message = "Employee name is required")
    @Size(max = 150, message = "Employee name must not exceed 150 characters")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    private String email;

    @Size(max = 50, message = "Phone must not exceed 50 characters")
    private String phone;

    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    @NotNull(message = "Joining date is required")
    private LocalDate joiningDate;

    private UUID employmentTypeId;

    private UUID statusId;

    private UUID designationId;

    /**
     * UUIDs of skills from {@code list_values}. Defaults to an empty list when
     * absent.
     */
    private List<UUID> skillIds;

    /**
     * Office or remote location of the employee. Stored in {@code meta_data}.
     */
    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    // ── Getters ───────────────────────────────────────────────────────────────

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public UUID getDepartmentId() {
        return departmentId;
    }

    public LocalDate getJoiningDate() {
        return joiningDate;
    }

    public UUID getEmploymentTypeId() {
        return employmentTypeId;
    }

    public UUID getStatusId() {
        return statusId;
    }

    public UUID getDesignationId() {
        return designationId;
    }

    public List<UUID> getSkillIds() {
        return skillIds;
    }

    public String getLocation() {
        return location;
    }

    // ── Setters ───────────────────────────────────────────────────────────────

    public void setName(String name) {
        this.name = name;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setDepartmentId(UUID departmentId) {
        this.departmentId = departmentId;
    }

    public void setJoiningDate(LocalDate joiningDate) {
        this.joiningDate = joiningDate;
    }

    public void setEmploymentTypeId(UUID employmentTypeId) {
        this.employmentTypeId = employmentTypeId;
    }

    public void setStatusId(UUID statusId) {
        this.statusId = statusId;
    }

    public void setDesignationId(UUID designationId) {
        this.designationId = designationId;
    }

    public void setSkillIds(List<UUID> skillIds) {
        this.skillIds = skillIds;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
