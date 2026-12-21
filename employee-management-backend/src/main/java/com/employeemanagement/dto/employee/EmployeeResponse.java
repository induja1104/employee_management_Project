package com.employeemanagement.dto.employee;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EmployeeResponse {

    private UUID             id;
    private String           employeeCode;
    private String           name;
    private String           phone;
    private String           department;
    private String           employmentType;
    private String           status;
    private List<SkillOption> skills;
    private String           location;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillOption {
        private UUID   id;
        private String name;
    }
}
