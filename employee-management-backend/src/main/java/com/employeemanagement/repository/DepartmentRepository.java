package com.employeemanagement.repository;

import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jooq.DSLContext;
import org.jooq.impl.DSL;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import static com.employeemanagement.generated.jooq.tables.Departments.DEPARTMENTS;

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
}
