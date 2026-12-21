package com.employeemanagement.repository;

import com.employeemanagement.dto.employee.DropdownOption;
import com.employeemanagement.dto.employee.GetAllEmployeesRequest;
import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jooq.Condition;
import org.jooq.DSLContext;
import org.jooq.Field;
import org.jooq.Record2;
import org.jooq.SortField;
import org.jooq.Table;
import org.jooq.impl.DSL;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static com.employeemanagement.generated.jooq.tables.Departments.DEPARTMENTS;
import static com.employeemanagement.generated.jooq.tables.Employees.EMPLOYEES;

@Repository
@RequiredArgsConstructor
@Slf4j
public class EmployeeRepository {

    private final DSLContext dsl;

    // ── GetById ───────────────────────────────────────────────────────────────

    /**
     * Returns the employee record with the given primary key, or {@code null}
     * when no row matches. The caller (handler) decides whether a missing row
     * is an error. Uses a full-row {@code selectFrom} so that
     * {@link com.employeemanagement.mapper.EmployeeMapper#toResponse} can read
     * every column including {@code skill_ids} and {@code meta_data}.
     */
    public EmployeesRecord findById(UUID id) {
        log.debug("[EmployeeRepository] findById — id={}", id);
        return dsl.selectFrom(EMPLOYEES)
                .where(EMPLOYEES.ID.eq(id))
                .fetchOne();
    }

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

    // Aliases used by the GetAll query. list_values has no generated jOOQ class,
    // so the employment-type / status joins are written with plain SQL fields.
    private static final Table<?> EMPLOYMENT_TYPE_LV = DSL.table("list_values").as("et");
    private static final Table<?> STATUS_LV          = DSL.table("list_values").as("st");

    private static final Field<UUID>   ET_ID   = DSL.field("et.id",   UUID.class);
    private static final Field<String> ET_NAME = DSL.field("et.name", String.class);
    private static final Field<UUID>   ST_ID   = DSL.field("st.id",   UUID.class);
    private static final Field<String> ST_NAME = DSL.field("st.name", String.class);

    /**
     * Returns a page of employee records matching the given filters and sort.
     *
     * <p>Department and list_values are LEFT JOINed so the search filter and
     * the {@code department} / {@code employmentType} / {@code status} sort
     * options can operate on the resolved names, mirroring how
     * {@link DepartmentRepository#findAll} works for departments.
     */
    public List<EmployeesRecord> findAll(GetAllEmployeesRequest request) {
        int page     = request.getPage()     == null ? 1  : request.getPage();
        int pageSize = request.getPageSize() == null ? 25 : request.getPageSize();
        int offset   = (page - 1) * pageSize;

        return dsl
                .select(EMPLOYEES.asterisk())
                .from(EMPLOYEES)
                .leftJoin(DEPARTMENTS)
                    .on(EMPLOYEES.DEPARTMENT_ID.eq(DEPARTMENTS.ID))
                .leftJoin(EMPLOYMENT_TYPE_LV)
                    .on(EMPLOYEES.EMPLOYMENT_TYPE_ID.eq(ET_ID))
                .leftJoin(STATUS_LV)
                    .on(EMPLOYEES.STATUS_ID.eq(ST_ID))
                .where(buildConditions(request))
                .orderBy(buildSort(request))
                .limit(pageSize)
                .offset(offset)
                .fetchInto(EmployeesRecord.class);
    }

    /**
     * Returns the total number of employee records matching the given filters.
     */
    public int countAll(GetAllEmployeesRequest request) {
        Integer count = dsl
                .selectCount()
                .from(EMPLOYEES)
                .leftJoin(DEPARTMENTS)
                    .on(EMPLOYEES.DEPARTMENT_ID.eq(DEPARTMENTS.ID))
                .leftJoin(EMPLOYMENT_TYPE_LV)
                    .on(EMPLOYEES.EMPLOYMENT_TYPE_ID.eq(ET_ID))
                .leftJoin(STATUS_LV)
                    .on(EMPLOYEES.STATUS_ID.eq(ST_ID))
                .where(buildConditions(request))
                .fetchOneInto(Integer.class);
        return count != null ? count : 0;
    }

    private List<Condition> buildConditions(GetAllEmployeesRequest request) {
        List<Condition> conditions = new ArrayList<>();

        if (request.getDepartment() != null) {
            conditions.add(EMPLOYEES.DEPARTMENT_ID.eq(request.getDepartment()));
        }
        if (request.getEmploymentType() != null) {
            conditions.add(EMPLOYEES.EMPLOYMENT_TYPE_ID.eq(request.getEmploymentType()));
        }
        if (request.getStatus() != null) {
            conditions.add(EMPLOYEES.STATUS_ID.eq(request.getStatus()));
        }
        if (request.getSkills() != null && !request.getSkills().isEmpty()) {
            conditions.add(skillsContainAll(request.getSkills()));
        }
        if (request.getJoiningDateFrom() != null) {
            conditions.add(EMPLOYEES.JOINING_DATE.ge(request.getJoiningDateFrom()));
        }
        if (request.getJoiningDateTo() != null) {
            conditions.add(EMPLOYEES.JOINING_DATE.le(request.getJoiningDateTo()));
        }
        if (Boolean.TRUE.equals(request.getActiveOnly())) {
            conditions.add(DSL.lower(ST_NAME).eq("active"));
        }

        if (request.getSearch() != null && !request.getSearch().isBlank()) {
            String pattern = "%" + request.getSearch().trim().toLowerCase() + "%";
            conditions.add(
                    EMPLOYEES.NAME.likeIgnoreCase(pattern)
                            .or(EMPLOYEES.EMPLOYEE_CODE.likeIgnoreCase(pattern))
                            .or(EMPLOYEES.EMAIL.likeIgnoreCase(pattern))
                            .or(EMPLOYEES.PHONE.likeIgnoreCase(pattern))
                            .or(DEPARTMENTS.NAME.likeIgnoreCase(pattern))
                            .or(ET_NAME.likeIgnoreCase(pattern))
                            .or(ST_NAME.likeIgnoreCase(pattern))
            );
        }

        return conditions;
    }

    /**
     * {@code skill_ids @> '["id1","id2"]'::jsonb} — matches employees whose
     * JSONB UUID array contains every requested skill id (AND semantics).
     */
    private Condition skillsContainAll(List<UUID> skillIds) {
        String json = skillIds.stream()
                .map(id -> "\"" + id + "\"")
                .collect(Collectors.joining(",", "[", "]"));
        return DSL.condition("skill_ids @> {0}::jsonb", DSL.val(json));
    }

    private SortField<?> buildSort(GetAllEmployeesRequest request) {
        boolean desc = "DESC".equalsIgnoreCase(request.getSortDirection());

        return switch (request.getSortBy() == null ? "name" : request.getSortBy()) {
            case "employeeCode"   -> desc ? EMPLOYEES.EMPLOYEE_CODE.desc() : EMPLOYEES.EMPLOYEE_CODE.asc();
            case "email"         -> desc ? EMPLOYEES.EMAIL.desc()         : EMPLOYEES.EMAIL.asc();
            case "phone"          -> desc ? EMPLOYEES.PHONE.desc()          : EMPLOYEES.PHONE.asc();
            case "department"     -> desc ? DEPARTMENTS.NAME.desc()         : DEPARTMENTS.NAME.asc();
            case "employmentType" -> desc ? ET_NAME.desc()                  : ET_NAME.asc();
            case "status"         -> desc ? ST_NAME.desc()                  : ST_NAME.asc();
            case "joiningDate"    -> desc ? EMPLOYEES.JOINING_DATE.desc()   : EMPLOYEES.JOINING_DATE.asc();
            case "createdOn"      -> desc ? EMPLOYEES.CREATED_ON.desc()     : EMPLOYEES.CREATED_ON.asc();
            case "updatedOn"      -> desc ? EMPLOYEES.UPDATED_ON.desc()     : EMPLOYEES.UPDATED_ON.asc();
            default               -> desc ? EMPLOYEES.NAME.desc()           : EMPLOYEES.NAME.asc();
        };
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

    // ── Update ────────────────────────────────────────────────────────────────

    /**
     * Updates only the mutable columns of the employee row with the given
     * primary key: {@code name}, {@code phone}, {@code department_id},
     * {@code joining_date}, {@code employment_type_id}, {@code status_id},
     * {@code designation_id}, {@code skill_ids}, {@code meta_data}, and
     * {@code updated_on}. Immutable columns ({@code email},
     * {@code employee_code}, {@code created_on}, {@code created_by},
     * {@code id}) are never written.
     *
     * <p>Uses an explicit column-list UPDATE rather than {@code record.store()},
     * because the record originates from a SELECT and the update must not
     * depend on jOOQ change-tracking. Nullable columns are set to {@code NULL}
     * when the caller passes {@code null} (PUT full-replace semantics), while
     * {@code skillIds} and {@code metaData} are NOT NULL and must be passed as
     * possibly-empty collections.
     *
     * @return the affected row count — {@code 0} when no row matches the id
     */
    public int updateById(UUID id, String name, String phone,
                          UUID departmentId, LocalDate joiningDate,
                          UUID employmentTypeId, UUID statusId,
                          UUID designationId, List<UUID> skillIds,
                          Map<String, Object> metaData, OffsetDateTime updatedOn) {
        log.debug("[EmployeeRepository] updateById — id={}", id);

        return dsl
                .update(EMPLOYEES)
                .set(EMPLOYEES.NAME, name)
                .set(EMPLOYEES.PHONE, phone)
                .set(EMPLOYEES.DEPARTMENT_ID, departmentId)
                .set(EMPLOYEES.JOINING_DATE, joiningDate)
                .set(EMPLOYEES.EMPLOYMENT_TYPE_ID, employmentTypeId)
                .set(EMPLOYEES.STATUS_ID, statusId)
                .set(EMPLOYEES.DESIGNATION_ID, designationId)
                .set(EMPLOYEES.SKILL_IDS, skillIds)
                .set(EMPLOYEES.META_DATA, metaData)
                .set(EMPLOYEES.UPDATED_ON, updatedOn)
                .where(EMPLOYEES.ID.eq(id))
                .execute();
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
