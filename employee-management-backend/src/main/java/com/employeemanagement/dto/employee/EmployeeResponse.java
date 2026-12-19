package com.employeemanagement.dto.employee;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Response body for Employee API endpoints.
 *
 * <p>{@code location} is surfaced as a flat field extracted from the
 * {@code meta_data} JSONB column by the mapper.
 * The raw {@code meta_data} map is intentionally not exposed.
 */
public class EmployeeResponse {

    private UUID           id;
    private String         employeeCode;
    private String         name;
    private String         email;
    private String         phone;
    private UUID           departmentId;
    private LocalDate      joiningDate;
    private UUID           employmentTypeId;
    private UUID           statusId;
    private UUID           designationId;
    private List<UUID>     skillIds;
    private String         location;
    private OffsetDateTime createdOn;

    // ── Getters ───────────────────────────────────────────────────────────────

    public UUID getId() {
        return id;
    }

    public String getEmployeeCode() {
        return employeeCode;
    }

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

    public OffsetDateTime getCreatedOn() {
        return createdOn;
    }

    // ── Setters ───────────────────────────────────────────────────────────────

    public void setId(UUID id) {
        this.id = id;
    }

    public void setEmployeeCode(String employeeCode) {
        this.employeeCode = employeeCode;
    }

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

    public void setCreatedOn(OffsetDateTime createdOn) {
        this.createdOn = createdOn;
    }
}
