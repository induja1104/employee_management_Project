package com.employeemanagement.mapper;

import com.employeemanagement.dto.employee.EmployeeResponse;
import com.employeemanagement.dto.employee.EmployeeResponse.LookupValue;
import com.employeemanagement.dto.employee.EmployeeCreateResponse;
import com.employeemanagement.dto.employee.EmployeeUpdateResponse;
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

    public EmployeeResponse toResponse(EmployeesRecord record) {
        Set<UUID> listValueIds = collectListValueIds(record);
        Map<UUID, String> listValueNames  = employeeRepository.findListValueNamesByIds(listValueIds);
        Map<UUID, String> departmentNames = employeeRepository.findDepartmentNamesByIds(
                record.getDepartmentId() != null ? Set.of(record.getDepartmentId()) : Set.of());
        return build(record, departmentNames, listValueNames);
    }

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
                .map(r -> build(r, departmentNames, listValueNames))
                .collect(Collectors.toList());
    }

    /**
     * Maps a {@link EmployeesRecord} to the slim {@link EmployeeCreateResponse}
     * returned by the POST /employees endpoint.
     *
     * <p>Only server-generated or server-confirmed fields are included.
     * Fields the caller already submitted ({@code email}, {@code phone},
     * {@code location}) are omitted.
     */
    public EmployeeCreateResponse toCreateResponse(EmployeesRecord record) {
        Map<UUID, String> listValueNames  = employeeRepository.findListValueNamesByIds(collectListValueIds(record));
        Map<UUID, String> departmentNames = employeeRepository.findDepartmentNamesByIds(
                record.getDepartmentId() != null ? Set.of(record.getDepartmentId()) : Set.of());
        return buildCreate(record, departmentNames, listValueNames);
    }

    /**
     * Maps a {@link EmployeesRecord} to the slim {@link EmployeeUpdateResponse}
     * returned by the PUT /employees/{id} endpoint.
     *
     * <p>Mirrors {@link #toCreateResponse} — the PUT response is the same
     * contract as the POST response. Only server-confirmed fields are
     * included; caller-submitted values ({@code email}, {@code phone},
     * {@code location}) are intentionally omitted.
     */
    public EmployeeUpdateResponse toUpdateResponse(EmployeesRecord record) {
        Map<UUID, String> listValueNames  = employeeRepository.findListValueNamesByIds(collectListValueIds(record));
        Map<UUID, String> departmentNames = employeeRepository.findDepartmentNamesByIds(
                record.getDepartmentId() != null ? Set.of(record.getDepartmentId()) : Set.of());
        return buildUpdate(record, departmentNames, listValueNames);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private static Set<UUID> collectListValueIds(EmployeesRecord r) {
        Set<UUID> ids = new HashSet<>();
        if (r.getEmploymentTypeId() != null) ids.add(r.getEmploymentTypeId());
        if (r.getStatusId()         != null) ids.add(r.getStatusId());
        if (r.getSkillIds()         != null) ids.addAll(r.getSkillIds());
        return ids;
    }

    private static LookupValue toLookup(UUID id, Map<UUID, String> names) {
        if (id == null) return null;
        String name = names.get(id);
        if (name == null) return null;
        return LookupValue.builder().id(id).name(name).build();
    }

    private static EmployeeCreateResponse.LookupValue toCreateLookup(UUID id, Map<UUID, String> names) {
        if (id == null) return null;
        String name = names.get(id);
        if (name == null) return null;
        return EmployeeCreateResponse.LookupValue.builder().id(id).name(name).build();
    }

    private static EmployeeCreateResponse buildCreate(EmployeesRecord r,
                                                     Map<UUID, String> departmentNames,
                                                     Map<UUID, String> listValueNames) {
        return EmployeeCreateResponse.builder()
                .id(r.getId())
                .employeeCode(r.getEmployeeCode())
                .name(r.getName())
                .joiningDate(r.getJoiningDate())
                .department(toCreateLookup(r.getDepartmentId(), departmentNames))
                .employmentType(toCreateLookup(r.getEmploymentTypeId(), listValueNames))
                .status(toCreateLookup(r.getStatusId(), listValueNames))
                .skills(toCreateSkills(r.getSkillIds(), listValueNames))
                .build();
    }

    private static List<EmployeeCreateResponse.LookupValue> toCreateSkills(List<UUID> skillIds,
                                                                           Map<UUID, String> names) {
        return (skillIds != null)
                ? skillIds.stream()
                        .filter(names::containsKey)
                        .map(id -> EmployeeCreateResponse.LookupValue.builder()
                                .id(id)
                                .name(names.get(id))
                                .build())
                        .collect(Collectors.toList())
                : Collections.emptyList();
    }

    private static EmployeeUpdateResponse.LookupValue toUpdateLookup(UUID id, Map<UUID, String> names) {
        if (id == null) return null;
        String name = names.get(id);
        if (name == null) return null;
        return EmployeeUpdateResponse.LookupValue.builder().id(id).name(name).build();
    }

    private static EmployeeUpdateResponse buildUpdate(EmployeesRecord r,
                                                      Map<UUID, String> departmentNames,
                                                      Map<UUID, String> listValueNames) {
        return EmployeeUpdateResponse.builder()
                .id(r.getId())
                .employeeCode(r.getEmployeeCode())
                .name(r.getName())
                .joiningDate(r.getJoiningDate())
                .department(toUpdateLookup(r.getDepartmentId(), departmentNames))
                .employmentType(toUpdateLookup(r.getEmploymentTypeId(), listValueNames))
                .status(toUpdateLookup(r.getStatusId(), listValueNames))
                .skills(toUpdateSkills(r.getSkillIds(), listValueNames))
                .build();
    }

    private static List<EmployeeUpdateResponse.LookupValue> toUpdateSkills(List<UUID> skillIds,
                                                                           Map<UUID, String> names) {
        return (skillIds != null)
                ? skillIds.stream()
                        .filter(names::containsKey)
                        .map(id -> EmployeeUpdateResponse.LookupValue.builder()
                                .id(id)
                                .name(names.get(id))
                                .build())
                        .collect(Collectors.toList())
                : Collections.emptyList();
    }

    private static EmployeeResponse build(EmployeesRecord r,
                                          Map<UUID, String> departmentNames,
                                          Map<UUID, String> listValueNames) {
        List<LookupValue> skills = (r.getSkillIds() != null)
                ? r.getSkillIds().stream()
                        .filter(id -> listValueNames.containsKey(id))
                        .map(id -> LookupValue.builder()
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
                .email(r.getEmail())
                .phone(r.getPhone())
                .joiningDate(r.getJoiningDate())
                .department(toLookup(r.getDepartmentId(), departmentNames))
                .employmentType(toLookup(r.getEmploymentTypeId(), listValueNames))
                .status(toLookup(r.getStatusId(), listValueNames))
                .skills(skills)
                .location(meta != null && meta.get("location") != null
                        ? meta.get("location").toString() : null)
                .build();
    }
}
