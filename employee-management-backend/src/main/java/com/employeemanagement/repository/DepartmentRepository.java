package com.employeemanagement.repository;

import com.employeemanagement.dto.department.GetAllDepartmentsRequest;
import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jooq.Condition;
import org.jooq.DSLContext;
import org.jooq.SortField;
import org.jooq.UpdateSetMoreStep;
import org.jooq.impl.DSL;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static com.employeemanagement.generated.jooq.tables.Departments.DEPARTMENTS;
import static com.employeemanagement.generated.jooq.tables.Employees.EMPLOYEES;

@Repository
@RequiredArgsConstructor
@Slf4j
public class DepartmentRepository {

    private final DSLContext dsl;

    // ── Existence check ───────────────────────────────────────────────────────

    /**
     * Returns {@code true} if a department with the given name already exists,
     * using the case-insensitive unique index {@code uq_idx_departments_name_lower}.
     */
    public boolean existsByNameIgnoreCase(String name) {
        return dsl.fetchExists(
                DEPARTMENTS,
                DSL.lower(DEPARTMENTS.NAME).eq(name.trim().toLowerCase())
        );
    }

    /**
     * Duplicate check for updates — same case-insensitive comparison as
     * {@link #existsByNameIgnoreCase(String)} but excludes the row being
     * updated, so keeping or re-casing the department's own name is allowed.
     */
    public boolean existsByNameIgnoreCaseAndIdNot(String name, UUID excludeId) {
        return dsl.fetchExists(
                DEPARTMENTS,
                DSL.lower(DEPARTMENTS.NAME).eq(name.trim().toLowerCase())
                        .and(DEPARTMENTS.ID.ne(excludeId))
        );
    }

    // ── Code sequence ─────────────────────────────────────────────────────────

    /**
     * Returns the highest numeric suffix currently stored in
     * {@code department_code}, or {@code 0} when the table is empty.
     *
     * <p>Uses {@code CAST(SUBSTRING(department_code FROM 6) AS INTEGER)} to
     * perform a true numeric comparison so DEPT-10 correctly sorts above DEPT-9.
     */
    public int findMaxDepartmentCodeSequence() {
        Integer max = dsl.select(
                        DSL.max(DSL.field("CAST(SUBSTRING(department_code FROM 6) AS INTEGER)",
                                Integer.class)))
                .from(DEPARTMENTS)
                .fetchOneInto(Integer.class);
        return max != null ? max : 0;
    }

    // ── GetById ───────────────────────────────────────────────────────────────

    /**
     * Returns the department record with the given primary key, or
     * {@code null} when no row matches. The caller decides whether a missing
     * row is an error.
     */
    public DepartmentsRecord findById(UUID id) {
        log.debug("[DepartmentRepository] findById — id={}", id);

        return dsl
                .selectFrom(DEPARTMENTS)
                .where(DEPARTMENTS.ID.eq(id))
                .fetchOne();
    }

    // ── GetAll ────────────────────────────────────────────────────────────────

    /**
     * Returns a page of department records matching the given filters and sort.
     */
    public List<DepartmentsRecord> findAll(GetAllDepartmentsRequest request) {
        int page     = request.getPage()     == null ? 1  : request.getPage();
        int pageSize = request.getPageSize() == null ? 25 : request.getPageSize();
        int offset   = (page - 1) * pageSize;

        return dsl
                .selectFrom(DEPARTMENTS)
                .where(buildConditions(request))
                .orderBy(buildSort(request))
                .limit(pageSize)
                .offset(offset)
                .fetchInto(DepartmentsRecord.class);
    }

    /**
     * Returns the total number of department records matching the given filters.
     */
    public int countAll(GetAllDepartmentsRequest request) {
        Integer count = dsl
                .selectCount()
                .from(DEPARTMENTS)
                .where(buildConditions(request))
                .fetchOneInto(Integer.class);
        return count != null ? count : 0;
    }

    private List<Condition> buildConditions(GetAllDepartmentsRequest request) {
        List<Condition> conditions = new ArrayList<>();

        if (Boolean.FALSE.equals(request.getIncludeInactive())) {
            conditions.add(DEPARTMENTS.IS_ACTIVE.isTrue());
        }

        if (request.getSearch() != null && !request.getSearch().isBlank()) {
            String pattern = "%" + request.getSearch().trim().toLowerCase() + "%";
            conditions.add(
                    DEPARTMENTS.NAME.likeIgnoreCase(pattern)
                            .or(DEPARTMENTS.DEPARTMENT_CODE.likeIgnoreCase(pattern))
            );
        }

        return conditions;
    }

    private SortField<?> buildSort(GetAllDepartmentsRequest request) {
        boolean desc = "DESC".equalsIgnoreCase(request.getSortDirection());

        return switch (request.getSortBy() == null ? "name" : request.getSortBy()) {
            case "departmentCode" -> desc ? DEPARTMENTS.DEPARTMENT_CODE.desc() : DEPARTMENTS.DEPARTMENT_CODE.asc();
            case "createdOn"      -> desc ? DEPARTMENTS.CREATED_ON.desc()      : DEPARTMENTS.CREATED_ON.asc();
            case "updatedOn"      -> desc ? DEPARTMENTS.UPDATED_ON.desc()      : DEPARTMENTS.UPDATED_ON.asc();
            case "isActive"       -> desc ? DEPARTMENTS.IS_ACTIVE.desc()       : DEPARTMENTS.IS_ACTIVE.asc();
            default               -> desc ? DEPARTMENTS.NAME.desc()            : DEPARTMENTS.NAME.asc();
        };
    }

    // ── Insert ────────────────────────────────────────────────────────────────

    /**
     * Inserts a new department record in its own independent transaction
     * ({@code REQUIRES_NEW}) to support clean retry on code-collision.
     *
     * @param record the fully populated record to insert
     * @return the same record after successful insertion
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public DepartmentsRecord insert(DepartmentsRecord record) {
        dsl.executeInsert(record);
        return record;
    }

    // ── Update ────────────────────────────────────────────────────────────────

    /**
     * Updates only the mutable columns of the department row with the given
     * primary key: {@code name}, {@code is_active}, {@code meta_data}, and
     * {@code updated_on}. Immutable columns ({@code department_code},
     * {@code created_on}, {@code created_by}, {@code id}) are never written.
     *
     * <p>Uses an explicit column-list UPDATE rather than {@code record.store()},
     * because the record originates from a SELECT and the update must not
     * depend on jOOQ change-tracking.
     *
     * @return the affected row count — {@code 0} when no row matches the id
     */
    public int updateById(UUID id, String name, boolean isActive,
                          Map<String, Object> metaData, OffsetDateTime updatedOn) {
        log.debug("[DepartmentRepository] updateById — id={}", id);

        return dsl
                .update(DEPARTMENTS)
                .set(DEPARTMENTS.NAME, name)
                .set(DEPARTMENTS.IS_ACTIVE, isActive)
                .set(DEPARTMENTS.META_DATA, metaData)
                .set(DEPARTMENTS.UPDATED_ON, updatedOn)
                .where(DEPARTMENTS.ID.eq(id))
                .execute();
    }

    // ── Patch ─────────────────────────────────────────────────────────────────

    /**
     * Partial update for PATCH semantics — writes only the columns whose
     * accompanying {@code update*} flag (or non-null {@code isActive}) marks
     * them as supplied in the request. Absent fields keep their stored values.
     * {@code updated_on} is always stamped. Immutable columns
     * ({@code department_code}, {@code created_on}, {@code created_by},
     * {@code id}) are never written.
     *
     * @param name       trimmed name — written only when {@code updateName}
     * @param updateName whether {@code name} was supplied in the patch body
     * @param metaData   merged meta_data map — written only when {@code updateMeta}
     * @param updateMeta whether {@code description}/{@code location} were supplied
     * @param isActive    new active flag — written only when non-null
     * @return the affected row count — {@code 0} when no row matches the id
     */
    public int patchById(UUID id,
                         String name, boolean updateName,
                         Map<String, Object> metaData, boolean updateMeta,
                         Boolean isActive,
                         OffsetDateTime updatedOn) {
        log.debug("[DepartmentRepository] patchById — id={}", id);

        UpdateSetMoreStep<DepartmentsRecord> step = dsl
                .update(DEPARTMENTS)
                .set(DEPARTMENTS.UPDATED_ON, updatedOn);

        if (updateName)          step = step.set(DEPARTMENTS.NAME, name);
        if (updateMeta)          step = step.set(DEPARTMENTS.META_DATA, metaData);
        if (isActive != null)    step = step.set(DEPARTMENTS.IS_ACTIVE, isActive);

        return step
                .where(DEPARTMENTS.ID.eq(id))
                .execute();
    }

    // ── Employee counts ───────────────────────────────────────────────────────

    /**
     * Returns a map of department UUID → employee count for the given set of
     * department IDs. Executed as a single GROUP BY query so callers can enrich
     * an entire page of departments without N+1 round trips. Department IDs that
     * have no employees are absent from the returned map (treat missing as 0).
     */
    public Map<UUID, Integer> countEmployeesByDepartmentIds(Collection<UUID> departmentIds) {
        if (departmentIds == null || departmentIds.isEmpty()) {
            return Collections.emptyMap();
        }

        var rows = dsl
                .select(EMPLOYEES.DEPARTMENT_ID, DSL.count().as("emp_count"))
                .from(EMPLOYEES)
                .where(EMPLOYEES.DEPARTMENT_ID.in(departmentIds))
                .groupBy(EMPLOYEES.DEPARTMENT_ID)
                .fetch();

        Map<UUID, Integer> result = new LinkedHashMap<>();
        for (var row : rows) {
            result.put(row.value1(), row.value2());
        }
        return result;
    }

    // ── Dropdown ──────────────────────────────────────────────────────────────

    public List<DepartmentsRecord> findAllActiveForDropdown() {
        return dsl.selectFrom(DEPARTMENTS)
                .where(DEPARTMENTS.IS_ACTIVE.isTrue())
                .orderBy(DEPARTMENTS.NAME.asc())
                .fetchInto(DepartmentsRecord.class);
    }
}
