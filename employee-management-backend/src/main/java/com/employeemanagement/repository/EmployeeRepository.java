package com.employeemanagement.repository;

import com.employeemanagement.dto.employee.EmployeeDropdownResponse.DropdownOption;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jooq.DSLContext;
import org.jooq.Record2;
import org.jooq.impl.DSL;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static com.employeemanagement.generated.jooq.tables.Departments.DEPARTMENTS;
import static com.employeemanagement.generated.jooq.tables.Employees.EMPLOYEES;

@Repository
@RequiredArgsConstructor
@Slf4j
public class EmployeeRepository {

    private final DSLContext dsl;

    // ── Existence checks ──────────────────────────────────────────────────────

    /**
     * Returns {@code true} if an employee with the given email already exists,
     * using a case-insensitive comparison consistent with
     * {@code uq_idx_employees_email_lower}.
     */
    public boolean existsByEmailIgnoreCase(String email) {
        return dsl.fetchExists(
                EMPLOYEES,
                DSL.lower(EMPLOYEES.EMAIL).eq(email.trim().toLowerCase())
        );
    }

    /**
     * Returns {@code true} if a department with the given ID exists and is active.
     */
    public boolean existsActiveDepartmentById(UUID departmentId) {
        return dsl.fetchExists(
                DEPARTMENTS,
                DEPARTMENTS.ID.eq(departmentId).and(DEPARTMENTS.IS_ACTIVE.isTrue())
        );
    }

    // ── Lookup-value validation ───────────────────────────────────────────────

    /**
     * Returns the subset of {@code candidateIds} that do not exist in
     * {@code list_values}. Uses plain SQL — no jOOQ class generated for that table.
     */
    public Set<UUID> findInvalidListValueIds(Collection<UUID> candidateIds) {
        if (candidateIds == null || candidateIds.isEmpty()) {
            return Collections.emptySet();
        }

        Set<UUID> candidates = new HashSet<>(candidateIds);
        List<UUID> found = dsl
                .select(DSL.field("id", UUID.class))
                .from(DSL.table("list_values"))
                .where(DSL.field("id", UUID.class).in(candidates))
                .fetchInto(UUID.class);

        Set<UUID> invalid = new HashSet<>(candidates);
        invalid.removeAll(found);
        return invalid;
    }

    // ── Code sequence ─────────────────────────────────────────────────────────

    /**
     * Returns the highest numeric suffix in {@code employee_code}, or {@code 0}
     * when the table is empty. Uses numeric cast so EMP-10 sorts above EMP-9.
     */
    public int findMaxEmployeeCodeSequence() {
        Integer max = dsl.select(
                        DSL.max(DSL.field("CAST(SUBSTRING(employee_code FROM 5) AS INTEGER)",
                                Integer.class)))
                .from(EMPLOYEES)
                .fetchOneInto(Integer.class);
        return max != null ? max : 0;
    }

    // ── Name resolution ───────────────────────────────────────────────────────

    /**
     * Returns the department name for the given department UUID, or {@code null}.
     */
    public String findDepartmentNameById(UUID departmentId) {
        if (departmentId == null) return null;
        return dsl.select(DEPARTMENTS.NAME)
                .from(DEPARTMENTS)
                .where(DEPARTMENTS.ID.eq(departmentId))
                .fetchOneInto(String.class);
    }

    /**
     * Returns a UUID→name map for all given department IDs in one query.
     */
    public Map<UUID, String> findDepartmentNamesByIds(Collection<UUID> ids) {
        if (ids == null || ids.isEmpty()) return Collections.emptyMap();
        List<Record2<UUID, String>> rows = dsl
                .select(DEPARTMENTS.ID, DEPARTMENTS.NAME)
                .from(DEPARTMENTS)
                .where(DEPARTMENTS.ID.in(ids))
                .fetch();
        Map<UUID, String> map = new LinkedHashMap<>();
        for (Record2<UUID, String> r : rows) map.put(r.value1(), r.value2());
        return map;
    }

    /**
     * Returns a UUID→name map for the given set of list_values IDs.
     * Any ID not found is simply absent from the map.
     */
    public Map<UUID, String> findListValueNamesByIds(Collection<UUID> ids) {
        if (ids == null || ids.isEmpty()) return Collections.emptyMap();
        List<Record2<UUID, String>> rows = dsl
                .select(
                        DSL.field("id",   UUID.class),
                        DSL.field("name", String.class)
                )
                .from(DSL.table("list_values"))
                .where(DSL.field("id", UUID.class).in(ids))
                .fetch();
        Map<UUID, String> map = new LinkedHashMap<>();
        for (Record2<UUID, String> r : rows) map.put(r.value1(), r.value2());
        return map;
    }

    // ── FindAll ───────────────────────────────────────────────────────────────

    /**
     * Returns all employee records ordered by created_on descending.
     */
    public List<EmployeesRecord> findAll() {
        return dsl.selectFrom(EMPLOYEES)
                .orderBy(EMPLOYEES.CREATED_ON.desc())
                .fetchInto(EmployeesRecord.class);
    }

    // ── Dropdown options ──────────────────────────────────────────────────────

    /**
     * Returns every active list_values row whose parent list_names.name matches
     * {@code listName} (case-insensitive), ordered alphabetically.
     */
    public List<DropdownOption> findActiveOptionsByListName(String listName) {
        return dsl
                .select(
                        DSL.field("lv.id",   UUID.class),
                        DSL.field("lv.name", String.class)
                )
                .from(DSL.table("list_values").as("lv"))
                .join(DSL.table("list_names").as("ln"))
                    .on(DSL.field("lv.list_name_id").eq(DSL.field("ln.id")))
                .where(
                        DSL.lower(DSL.field("ln.name", String.class))
                                .eq(listName.trim().toLowerCase())
                )
                .and(DSL.field("lv.is_active", Boolean.class).isTrue())
                .and(DSL.field("ln.is_active", Boolean.class).isTrue())
                .orderBy(DSL.field("lv.name", String.class).asc())
                .fetch(r -> DropdownOption.builder()
                        .id(r.value1())
                        .name(r.value2())
                        .build());
    }

    // ── Insert ────────────────────────────────────────────────────────────────

    /**
     * Inserts a new employee record in its own independent transaction
     * ({@code REQUIRES_NEW}) to support clean retry on code-collision.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public EmployeesRecord insert(EmployeesRecord record) {
        dsl.executeInsert(record);
        return record;
    }
}
