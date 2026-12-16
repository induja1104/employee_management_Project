import { useState, useMemo, useCallback, useEffect } from 'react';
import { UserPlus, SlidersHorizontal, BarChart2 } from 'lucide-react';
import { EMPLOYEES } from '../data/employeeData';
import EmpTable      from '../components/employees/EmpTable';
import FilterDrawer  from '../components/employees/FilterDrawer';
import StatsDrawer   from '../components/employees/StatsDrawer';
import ViewDrawer    from '../components/employees/ViewDrawer';
import EmployeeModal from '../components/employees/EmployeeModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import styles        from './EmployeesPage.module.css';

// ─── Default filter state ─────────────────────────────────────────────────────
const DEFAULT_FILTERS = {
  search:         '',
  department:     '',
  skills:         [],
  employmentType: '',
  statuses:       [],
  dateRange:      { from: '', to: '' },
  activeOnly:     false,
};

function countActive(f) {
  let n = 0;
  if (f.search)                           n++;
  if (f.department)                       n++;
  if (f.skills.length)                    n++;
  if (f.employmentType)                   n++;
  if (f.statuses.length)                  n++;
  if (f.dateRange.from || f.dateRange.to) n++;
  if (f.activeOnly)                       n++;
  return n;
}

// ─── Filter logic ─────────────────────────────────────────────────────────────
function applyFilters(employees, f) {
  return employees.filter((emp) => {
    const q = f.search.toLowerCase();
    if (q && !(
      emp.name.toLowerCase().includes(q) ||
      emp.id.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q)
    )) return false;
    if (f.department && emp.department !== f.department)          return false;
    if (f.skills.length && !f.skills.every((s) => emp.skills?.includes(s))) return false;
    if (f.employmentType && emp.employmentType !== f.employmentType) return false;
    if (f.statuses.length && !f.statuses.includes(emp.status))   return false;
    if (f.activeOnly && emp.status !== 'Active')                  return false;
    if (f.dateRange.from && emp.joiningDate < f.dateRange.from)   return false;
    if (f.dateRange.to   && emp.joiningDate > f.dateRange.to)     return false;
    return true;
  });
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function EmployeesPage({ initialAction, onInitialActionConsumed }) {
  // Data
  const [employees, setEmployees] = useState(EMPLOYEES);

  // Filters (pending = what user is editing; applied = what table sees)
  const [pendingFilters, setPendingFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);

  // Pagination
  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Selection
  const [selected, setSelected] = useState(new Set());

  // Panel / modal open states
  const [filterOpen, setFilterOpen] = useState(false);
  const [statsOpen,  setStatsOpen]  = useState(false);
  const [viewEmp,    setViewEmp]    = useState(null);
  const [editEmp,    setEditEmp]    = useState(null);
  const [deleteIds,  setDeleteIds]  = useState(null);

  // ── Consume initialAction from Quick Actions / external navigation ─────────
  useEffect(() => {
    if (initialAction === 'add') {
      setEditEmp('new');
      onInitialActionConsumed?.();
    }
  // Run only when initialAction changes (page navigation event)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAction]);

  // ── Derived ───────────────────────────────────────────────────────────────
  const filtered = useMemo(
    () => applyFilters(employees, appliedFilters),
    [employees, appliedFilters]
  );

  const pageRows = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  const activeFilterCount = countActive(appliedFilters);

  // ── Filter handlers ────────────────────────────────────────────────────────
  function handleApply() {
    setAppliedFilters(pendingFilters);
    setPage(1);
    setSelected(new Set());
  }

  function handleReset() {
    setPendingFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
    setSelected(new Set());
  }

  // ── Selection ──────────────────────────────────────────────────────────────
  function handleSelectAll(checked) {
    setSelected(checked ? new Set(pageRows.map((r) => r.id)) : new Set());
  }

  function handleSelectOne(id, checked) {
    setSelected((prev) => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
  }

  // ── Pagination ─────────────────────────────────────────────────────────────
  function handlePageChange(p)   { setPage(p);  setSelected(new Set()); }
  function handlePageSizeChange(n) { setPageSize(n); setPage(1); setSelected(new Set()); }

  // ── CRUD ───────────────────────────────────────────────────────────────────
  const handleSave = useCallback((form) => {
    setEmployees((prev) => {
      if (form.id) return prev.map((e) => (e.id === form.id ? { ...e, ...form } : e));
      const maxNum = prev.reduce((acc, e) => {
        const n = parseInt(e.id.replace('EMP-', ''), 10);
        return isNaN(n) ? acc : Math.max(acc, n);
      }, 0);
      return [{ ...form, id: `EMP-${String(maxNum + 1).padStart(3, '0')}` }, ...prev];
    });
  }, []);

  function handleDeleteConfirm() {
    if (!deleteIds) return;
    setEmployees((prev) => prev.filter((e) => !deleteIds.includes(e.id)));
    setSelected((prev) => {
      const next = new Set(prev);
      deleteIds.forEach((id) => next.delete(id));
      return next;
    });
    setDeleteIds(null);
  }

  const deleteCount = deleteIds?.length ?? 0;

  return (
    <div className={styles.page}>

      {/* ── Page header ── */}
      <div className={styles.pageHeader}>
        <div className={styles.pageHeading}>
          <h2 className={styles.pageTitle}>Employee Management</h2>
          <p className={styles.pageSubtitle}>
            View, manage, search, and filter employee records.
          </p>
        </div>

        <div className={styles.headerActions}>
          {/* Statistics icon button */}
          <button
            className={`${styles.iconBtn} ${statsOpen ? styles.iconBtnActive : ''}`}
            onClick={() => { setStatsOpen((o) => !o); setFilterOpen(false); }}
            title="Employee Statistics"
            aria-label="Open statistics panel"
          >
            <BarChart2 size={18} />
          </button>

          {/* Filters icon button */}
          <button
            className={`${styles.iconBtn} ${filterOpen ? styles.iconBtnActive : ''} ${activeFilterCount > 0 ? styles.iconBtnBadged : ''}`}
            onClick={() => { setFilterOpen((o) => !o); setStatsOpen(false); }}
            title="Filter Employees"
            aria-label="Open filter panel"
          >
            <SlidersHorizontal size={18} />
            {activeFilterCount > 0 && (
              <span className={styles.iconBtnBadge}>{activeFilterCount}</span>
            )}
          </button>

          {/* Add Employee */}
          <button
            className={styles.addBtn}
            onClick={() => setEditEmp('new')}
            title="Add Employee"
            aria-label="Add Employee"
          >
            <UserPlus size={16} />
            <span className={styles.addBtnLabel}>Add Employee</span>
          </button>
        </div>
      </div>

      {/* ── Stats bar (inline, below header) ── */}
      <StatsDrawer
        open={statsOpen}
        employees={filtered}
        onClose={() => setStatsOpen(false)}
      />

      {/* ── Active filter summary strip ── */}
      {activeFilterCount > 0 && (
        <div className={styles.filterStrip}>
          <span className={styles.filterStripText}>
            <SlidersHorizontal size={13} />
            {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active
            &mdash; showing <strong>{filtered.length}</strong> of <strong>{employees.length}</strong> employees
          </span>
          <button className={styles.filterStripClear} onClick={handleReset}>
            Clear all filters
          </button>
        </div>
      )}

      {/* ── Table ── */}
      <EmpTable
        rows={pageRows}
        page={page}
        pageSize={pageSize}
        totalRows={filtered.length}
        selected={selected}
        onSelectAll={handleSelectAll}
        onSelectOne={handleSelectOne}
        onView={(emp) => setViewEmp(emp)}
        onEdit={(emp) => setEditEmp(emp)}
        onDelete={(ids) => setDeleteIds(ids)}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />

      {/* ── Filter drawer ── */}
      <FilterDrawer
        open={filterOpen}
        filters={pendingFilters}
        onChange={setPendingFilters}
        onApply={handleApply}
        onReset={handleReset}
        onClose={() => setFilterOpen(false)}
      />

      {/* ── View drawer ── */}
      <ViewDrawer
        employee={viewEmp}
        onClose={() => setViewEmp(null)}
        onEdit={(emp) => setEditEmp(emp)}
      />

      {/* ── Add / Edit modal ── */}
      <EmployeeModal
        open={!!editEmp}
        mode={editEmp === 'new' ? 'add' : 'edit'}
        employee={editEmp !== 'new' ? editEmp : null}
        onClose={() => setEditEmp(null)}
        onSave={handleSave}
      />

      {/* ── Delete confirmation ── */}
      <ConfirmDialog
        open={!!deleteIds}
        title={deleteCount > 1 ? `Delete ${deleteCount} employees?` : 'Delete employee?'}
        message={
          deleteCount > 1
            ? `You are about to permanently delete ${deleteCount} employees. This action cannot be undone.`
            : 'You are about to permanently delete this employee. This action cannot be undone.'
        }
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteIds(null)}
      />
    </div>
  );
}
