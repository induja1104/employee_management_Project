package com.employeemanagement.mapper;

import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.dto.employee.EmployeeResponse.SkillOption;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import com.employeemanagement.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class EmployeeMapper {

    private final EmployeeRepository employeeRepository;

    /**
     * Maps a single record, resolving all UUID references inline.
     * Use this for single-record responses (create, getById).
     */
    public EmployeeResponse toResponse(EmployeesRecord record) {
        Set<UUID> listValueIds = collectListValueIds(record);
        Map<UUID, String> listValueNames = employeeRepository.findListValueNamesByIds(listValueIds);
        String departmentName = employeeRepository.findDepartmentNameById(record.getDepartmentId());
        return build(record, departmentName, listValueNames);
    }

    /**
     * Maps a list of records with a single batch lookup for all UUIDs.
     * Use this for list responses (getAll) to avoid N+1 queries.
     */
    public List<EmployeeResponse> toResponseList(List<EmployeesRecord> records) {
        Set<UUID> allListValueIds  = new HashSet<>();
        Set<UUID> allDepartmentIds = new HashSet<>();

        for (EmployeesRecord r : records) {
            allListValueIds.addAll(collectListValueIds(r));
            if (r.getDepartmentId() != null) allDepartmentIds.add(r.getDepartmentId());
        }

        Map<UUID, String> listValueNames  = employeeRepository.findListValueNamesByIds(allListValueIds);
        Map<UUID, String> departmentNames = employeeRepository.findDepartmentNamesByIds(allDepartmentIds);

        return records.stream()
                .map(r -> build(r, departmentNames.get(r.getDepartmentId()), listValueNames))
                .collect(Collectors.toList());
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private static Set<UUID> collectListValueIds(EmployeesRecord r) {
        Set<UUID> ids = new HashSet<>();
        if (r.getEmploymentTypeId() != null) ids.add(r.getEmploymentTypeId());
        if (r.getStatusId()         != null) ids.add(r.getStatusId());
        if (r.getSkillIds()         != null) ids.addAll(r.getSkillIds());
        return ids;
    }

    private static EmployeeResponse build(EmployeesRecord r,
                                          String departmentName,
                                          Map<UUID, String> listValueNames) {
        List<SkillOption> skills = (r.getSkillIds() != null)
                ? r.getSkillIds().stream()
                        .filter(id -> listValueNames.containsKey(id))
                        .map(id -> SkillOption.builder()
                                .id(id)
                                .name(listValueNames.get(id))
                                .build())
                        .collect(Collectors.toList())
                : Collections.emptyList();

        Map<String, Object> meta = r.getMetaData();

        return EmployeeResponse.builder()
                .id(r.getId())
                .employeeCode(r.getEmployeeCode())
                .name(r.getName())
                .phone(r.getPhone())
                .department(departmentName)
                .employmentType(listValueNames.get(r.getEmploymentTypeId()))
                .status(listValueNames.get(r.getStatusId()))
                .skills(skills)
                .location(meta != null && meta.get("location") != null
                        ? meta.get("location").toString() : null)
                .build();
    }
}
