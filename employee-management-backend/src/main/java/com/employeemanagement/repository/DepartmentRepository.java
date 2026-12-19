package com.employeemanagement.repository;

import com.employeemanagement.generated.jooq.tables.records.DepartmentsRecord;
import org.jooq.DSLContext;
import org.jooq.impl.DSL;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import static com.employeemanagement.generated.jooq.tables.Departments.DEPARTMENTS;

@Repository
public class DepartmentRepository {

    private final DSLContext dsl;

    public DepartmentRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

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
     * perform a true numeric comparison — not a lexicographic string MAX — so
     * DEPT-10 correctly sorts above DEPT-9.
     *
     * <p>The substring starts at position 6 to skip the five-character prefix
     * {@code "DEPT-"}.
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
     * ({@code REQUIRES_NEW}).
     *
     * <p>Using {@code REQUIRES_NEW} here is essential for the department-code
     * collision retry in {@link com.employeemanagement.service.DepartmentService}.
     * When a concurrent request causes a {@code uq_departments_department_code}
     * unique constraint violation, PostgreSQL marks the current transaction as
     * aborted. If the retry ran inside the same transaction it would fail
     * immediately with "current transaction is aborted". By running each INSERT
     * attempt in its own independent transaction (REQUIRES_NEW), a constraint
     * violation on one attempt is fully rolled back and the next attempt starts
     * with a clean, valid transaction.
     *
     * <p>The caller ({@code DepartmentService.create}) is annotated
     * {@code @Transactional}. Spring suspends that outer transaction for the
     * duration of this method and resumes it afterwards, so the name-duplicate
     * check and the successful insert are still visible to each other within
     * the same request lifecycle.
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
