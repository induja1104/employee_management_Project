import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { UserPlus, SlidersHorizontal, BarChart2, Search, X } from 'lucide-react';
import EmpTable      from '../components/employees/EmpTable';
import FilterDrawer  from '../components/employees/FilterDrawer';
import StatsDrawer   from '../components/employees/StatsDrawer';
import ViewDrawer    from '../components/employees/ViewDrawer';
import EmployeeModal from '../components/employees/EmployeeModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { getEmployees } from '../api/employeeApi';
import styles        from './EmployeesPage.module.css';

// ─── Default filter state ─────────────────────────────────────────────────────
const DEFAULT_FILTERS = {
  search:         '',
  department:     '',
  skills:         [],
  employmentType: '',
  status:         '',
  dateRange:      { from: '', to: '' },
  activeOnly:     false,
};

function countActive(f) {
  let n = 0;
  // search is excluded — it has its own standalone UI
  if (f.department)                       n++;
  if (f.skills.length)                    n++;
  if (f.employmentType)                   n++;
  if (f.status)                           n++;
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
      emp.email.toLowerCase().includes(q) ||
      emp.department?.toLowerCase().includes(q) ||
      emp.employmentType?.toLowerCase().includes(q)
    )) return false;
    if (f.department && emp.department !== f.department)          return false;
    if (f.skills.length && !f.skills.every((s) => emp.skills?.includes(s))) return false;
    if (f.employmentType && emp.employmentType !== f.employmentType) return false;
    if (f.status && emp.status !== f.status)                      return false;
    if (f.activeOnly && emp.status !== 'Active')                  return false;
    if (f.dateRange.from && emp.joiningDate < f.dateRange.from)   return false;
    if (f.dateRange.to   && emp.joiningDate > f.dateRange.to)     return false;
    return true;
  });
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function EmployeesPage({ initialAction, onInitialActionConsumed }) {
  // Data
  const [employees, setEmployees] = useState([]);

  // Fetch all employees on mount
  useEffect(() => {
    getEmployees()
      .then((data) => setEmployees(data))
      .catch((err) => console.error('[EmployeesPage] load failed:', err));
  }, []);

  // Filters (pending = what user is editing; applied = what table sees)
  const [pendingFilters, setPendingFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);

  // Pagination — kept for search onChange reset only; AG Grid owns the page UI
  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(10);
  // Selection
  const [selected, setSelected] = useState(new Set());

  // Panel / modal open states
  const [filterOpen,  setFilterOpen]  = useState(false);
  const [statsOpen,   setStatsOpen]   = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [viewEmp,     setViewEmp]     = useState(null);
  const [editEmp,     setEditEmp]     = useState(null);
  const [deleteIds,   setDeleteIds]   = useState(null);

  const searchWrapRef  = useRef(null);
  const searchInputRef = useRef(null);

  // ── Consume initialAction from Quick Actions / external navigation ─────────
  useEffect(() => {
    if (initialAction === 'add') {
      setEditEmp('new');
      onInitialActionConsumed?.();
    }
  // Run only when initialAction changes (page navigation event)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAction]);

  // ── Auto-focus search input when popup opens ─────────────────────────────
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  // ── Derived ───────────────────────────────────────────────────────────────
  const filtered = useMemo(
    () => applyFilters(employees, { ...appliedFilters, search: searchValue }),
    [employees, appliedFilters, searchValue]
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
    setSearchValue('');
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
  function handlePageChange(p)     { setPage(p);  setSelected(new Set()); }
  function handlePageSizeChange(n) { setPageSize(n); setPage(1); setSelected(new Set()); }

  // ── CRUD ───────────────────────────────────────────────────────────────────
  const handleSave = useCallback((savedEmployee) => {
    // savedEmployee is the EmployeeResponse from the API:
    // { id, employeeCode, name, email, phone, department,
    //   employmentType, status, skills, joiningDate, location, createdOn }
    setEmployees((prev) => {
      // Edit: replace existing
      if (prev.some((e) => e.id === savedEmployee.id)) {
        return prev.map((e) => e.id === savedEmployee.id ? savedEmployee : e);
      }
      // Create: prepend
      return [savedEmployee, ...prev];
    });
  }, []);

  function handleToggleStatusConfirm() {
    if (!deleteIds) return;
    setEmployees((prev) =>
      prev.map((e) =>
        deleteIds.includes(e.id)
          ? { ...e, status: e.status === 'Active' ? 'Inactive' : 'Active' }
          : e
      )
    );
    setSelected(new Set());
    setDeleteIds(null);
  }

  const toggleCount = deleteIds?.length ?? 0;

  // Determine if the action is "activate" or "deactivate" for the confirmation dialog
  const toggleTargets   = employees.filter((e) => deleteIds?.includes(e.id));
  const isActivating    = toggleTargets.length > 0 && toggleTargets.every((e) => e.status === 'Inactive');
  const toggleAction    = isActivating ? 'Activate' : 'Deactivate';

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
          {/* Search icon button */}
          <div className={styles.searchWrap} ref={searchWrapRef}>
            <button
              className={`${styles.iconBtn} ${searchOpen ? styles.iconBtnActive : ''}`}
              onClick={() => {
                setSearchOpen((o) => !o);
                setStatsOpen(false);
                setFilterOpen(false);
              }}
              title="Search Employees"
              aria-label="Search employees"
            >
              <Search size={18} />
              {searchValue && <span className={styles.iconBtnBadge}>&nbsp;</span>}
            </button>
          </div>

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

      {/* ── Search overlay + centered dialog (rendered at page level) ── */}
      {searchOpen && (
        <div className={styles.searchOverlay}>
          <div
            className={styles.searchDialog}
            role="search"
          >
            {/* Header: title + X close button */}
            <div className={styles.searchDialogHeader}>
              <span className={styles.searchDialogTitle}>Search Employees</span>
              <button
                className={styles.searchDialogXBtn}
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </div>

            {/* Input row */}
            <div className={styles.searchDialogInputRow}>
              <Search size={16} className={styles.searchDialogIcon} />
              <input
                ref={searchInputRef}
                className={styles.searchDialogInput}
                type="text"
                placeholder="Search by name, ID, email, department…"
                value={searchValue}
                autoFocus
                onChange={(e) => { setSearchValue(e.target.value); setPage(1); setSelected(new Set()); }}
                onKeyDown={(e) => { if (e.key === 'Enter') setSearchOpen(false); }}
              />
            </div>

            {/* Footer: Clear + Search buttons grouped on the right */}
            <div className={styles.searchDialogFooter}>
              <button
                className={styles.searchDialogClearBtn}
                onClick={() => { setSearchValue(''); searchInputRef.current?.focus(); }}
                disabled={!searchValue}
                title="Clear search"
                aria-label="Clear search"
              >
                <span>Clear</span>
              </button>
              <button
                className={styles.searchDialogSearchBtn}
                onClick={() => setSearchOpen(false)}
                title="Apply search"
                aria-label="Apply search"
              >
                <Search size={15} />
                <span>Search</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Stats bar (inline, below header) ── */}
      <StatsDrawer
        open={statsOpen}
        employees={filtered}
        onClose={() => setStatsOpen(false)}
      />

      {/* ── Active filter summary strip ── */}
      {(activeFilterCount > 0 || searchValue) && (
        <div className={styles.filterStrip}>
          <span className={styles.filterStripText}>
            <SlidersHorizontal size={13} />
            {activeFilterCount > 0 && searchValue
              ? `Search + ${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`
              : searchValue
              ? 'Search active'
              : `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`}
            &mdash; showing <strong>{filtered.length}</strong> of <strong>{employees.length}</strong> employees
          </span>
          <button className={styles.filterStripClear} onClick={handleReset}>
            Clear all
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
        onToggleStatus={(ids) => setDeleteIds(ids)}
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

      {/* ── Deactivate / Activate confirmation ── */}
      <ConfirmDialog
        open={!!deleteIds}
        variant={isActivating ? 'success' : 'danger'}
        title={toggleCount > 1
          ? `${toggleAction} ${toggleCount} employees?`
          : `${toggleAction} employee?`}
        message={isActivating
          ? (toggleCount > 1
              ? `You are about to activate ${toggleCount} employees. They will be marked as Active.`
              : 'You are about to activate this employee. They will be marked as Active.')
          : (toggleCount > 1
              ? `You are about to deactivate ${toggleCount} employees. They will be marked as Inactive.`
              : 'You are about to deactivate this employee. They will be marked as Inactive.')}
        confirmLabel={toggleAction}
        onConfirm={handleToggleStatusConfirm}
        onCancel={() => setDeleteIds(null)}
      />
    </div>
  );
}
