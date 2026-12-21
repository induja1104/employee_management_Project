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

    private UUID              id;
    private String            employeeCode;
    private String            name;
    private String            email;
    private String            phone;
    private java.time.LocalDate joiningDate;
    private LookupValue       department;
    private LookupValue       employmentType;
    private LookupValue       status;
    private List<LookupValue> skills;
    private String            location;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LookupValue {
        private UUID   id;
        private String name;
    }
}
