package com.employeemanagement.repository;

import com.employeemanagement.generated.jooq.tables.records.EmployeesRecord;
import org.jooq.DSLContext;
import org.jooq.impl.DSL;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static com.employeemanagement.generated.jooq.tables.Departments.DEPARTMENTS;
import static com.employeemanagement.generated.jooq.tables.Employees.EMPLOYEES;

@Repository
public class EmployeeRepository {

    private final DSLContext dsl;

    public EmployeeRepository(DSLContext dsl) {
        this.dsl = dsl;
    }

    // ── Existence checks ──────────────────────────────────────────────────────

    /**
     * Returns {@code true} if an employee with the given email already exists,
     * using a case-insensitive comparison consistent with the
     * {@code uq_idx_employees_email_lower} index on the table.
     */
    public boolean existsByEmailIgnoreCase(String email) {
        return dsl.fetchExists(
                EMPLOYEES,
                DSL.lower(EMPLOYEES.EMAIL).eq(email.trim().toLowerCase())
        );
    }

    /**
     * Returns {@code true} if a department with the given ID exists and is
     * active. Used to validate the {@code department_id} FK before INSERT so
     * that a missing department returns a clean 404 rather than a constraint
     * violation.
     */
    public boolean existsActiveDepartmentById(UUID departmentId) {
        return dsl.fetchExists(
                DEPARTMENTS,
                DEPARTMENTS.ID.eq(departmentId).and(DEPARTMENTS.IS_ACTIVE.isTrue())
        );
    }

    // ── Lookup-value validation ───────────────────────────────────────────────

    /**
     * Returns the subset of {@code candidateIds} that do not exist in the
     * {@code list_values} table.
     *
     * <p>Queries {@code list_values} directly via plain SQL because no jOOQ
     * class is generated for that table. Uses an {@code IN} clause over the
     * provided UUIDs and returns every candidate that was absent from the
     * result set.
     *
     * <p>Returns an empty set when {@code candidateIds} is null or empty,
     * avoiding an unnecessary database round-trip.
     *
     * @param candidateIds the UUIDs to validate
     * @return UUIDs from {@code candidateIds} that are not found in
     *         {@code list_values}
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
     * Returns the highest numeric suffix currently stored in
     * {@code employee_code}, or {@code 0} when the table is empty.
     *
     * <p>Uses {@code CAST(SUBSTRING(employee_code FROM 5) AS INTEGER)} for a
     * true numeric comparison — not lexicographic — so EMP-10 correctly sorts
     * above EMP-9. The substring starts at position 5 to skip the four-character
     * prefix {@code "EMP-"}.
     */
    public int findMaxEmployeeCodeSequence() {
        Integer max = dsl.select(
                        DSL.max(DSL.field("CAST(SUBSTRING(employee_code FROM 5) AS INTEGER)",
                                Integer.class)))
                .from(EMPLOYEES)
                .fetchOneInto(Integer.class);
        return max != null ? max : 0;
    }

    // ── Insert ────────────────────────────────────────────────────────────────

    /**
     * Inserts a new employee record in its own independent transaction
     * ({@code REQUIRES_NEW}).
     *
     * <p>Using {@code REQUIRES_NEW} here mirrors the pattern in
     * {@link DepartmentRepository#insert}. When a concurrent request causes a
     * {@code uq_employees_employee_code} unique constraint violation, PostgreSQL
     * marks the current transaction as aborted. Running each INSERT attempt in
     * its own independent transaction means a constraint violation on one
     * attempt is fully rolled back and the next attempt starts with a clean,
     * valid transaction.
     *
     * @param record the fully populated record to insert
     * @return the same record after successful insertion
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public EmployeesRecord insert(EmployeesRecord record) {
        dsl.executeInsert(record);
        return record;
    }
}
