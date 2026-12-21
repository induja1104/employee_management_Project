import { useState, useCallback, useEffect, useRef } from 'react';
import { UserPlus, SlidersHorizontal, BarChart2, Search, X } from 'lucide-react';
import EmpTable      from '../components/employees/EmpTable';
import FilterDrawer  from '../components/employees/FilterDrawer';
import StatsDrawer   from '../components/employees/StatsDrawer';
import ViewDrawer    from '../components/employees/ViewDrawer';
import EmployeeModal from '../components/employees/EmployeeModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import {
  getAllEmployees,
  getEmploymentTypes,
  getStatuses,
  getSkills,
  getDepartmentsDropdown,
} from '../api/employeeApi';
import styles        from './EmployeesPage.module.css';

// ─── Default filter state ─────────────────────────────────────────────────────
// Lookup filters hold names in the UI; the page resolves them to the UUIDs the
// POST /employees/all endpoint expects, using the dropdown lists fetched on mount.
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

/** Maps a backend EmployeeResponse to the shape the table/drawer/modal expect */
function toRow(emp) {
  // Phone is stored as "dialCode digits"; the modal edits digits only.
  const phoneNumber = emp.phone
    ? (emp.phone.includes(' ')
        ? emp.phone.split(' ').slice(1).join('')
        : emp.phone.replace(/\D/g, ''))
    : '';

  return {
    id:              emp.employeeCode,   // display id used by table/drawer
    uuid:            emp.id,             // server id for future endpoints
    employeeCode:    emp.employeeCode,
    name:            emp.name,
    email:           emp.email,
    phone:           emp.phone,
    phoneNumber,
    phoneCountryCode: 'IN',
    department:      emp.department?.name     ?? '',
    departmentId:    emp.department?.id       ?? null,
    employmentType:  emp.employmentType?.name ?? '',
    employmentTypeId: emp.employmentType?.id  ?? null,
    status:          emp.status?.name        ?? '',
    statusId:        emp.status?.id          ?? null,
    skills:          (emp.skills ?? []).map((s) => s.name),
    skillIds:        (emp.skills ?? []).map((s) => s.id),
    joiningDate:     emp.joiningDate ?? '',
    location:        emp.location ?? '',
  };
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function EmployeesPage({ initialAction, onInitialActionConsumed }) {
  // Data — server-driven page rows + pagination metadata
  const [employees,  setEmployees]  = useState([]);
  const [totalCount,  setTotalCount] = useState(0);
  const [loading,     setLoading]    = useState(false);
  const [fetchError,  setFetchError] = useState(null);

  // Dropdown option lists ({ id, name }) — used to resolve filter names to UUIDs
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [typeOptions,       setTypeOptions]       = useState([]);
  const [statusOptions,      setStatusOptions]    = useState([]);
  const [skillOptions,       setSkillOptions]     = useState([]);

  // Filters (pending = what user is editing; applied = what the API call uses)
  const [pendingFilters, setPendingFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);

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

  // ── Fetch dropdown option lists once on mount ─────────────────────────────
  useEffect(() => {
    Promise.all([
      getDepartmentsDropdown(),
      getEmploymentTypes(),
      getStatuses(),
      getSkills(),
    ])
      .then(([departments, employmentTypes, statuses, skills]) => {
        setDepartmentOptions(departments ?? []);
        setTypeOptions(employmentTypes ?? []);
        setStatusOptions(statuses ?? []);
        setSkillOptions(skills ?? []);
      })
      .catch((err) => console.error('[EmployeesPage] dropdown fetch failed:', err));
  }, []);

  // ── Fetch from API ────────────────────────────────────────────────────────
  const fetchEmployees = useCallback(async (filters, currentPage, currentPageSize) => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await getAllEmployees({
        page:            currentPage,
        pageSize:        currentPageSize,
        search:          filters.search || undefined,
        department:      filters.department
          ? departmentOptions.find((d) => d.name === filters.department)?.id
          : undefined,
        employmentType:  filters.employmentType
          ? typeOptions.find((t) => t.name === filters.employmentType)?.id
          : undefined,
        status:          filters.status
          ? statusOptions.find((s) => s.name === filters.status)?.id
          : undefined,
        skills:          filters.skills?.length
          ? filters.skills
              .map((name) => skillOptions.find((s) => s.name === name)?.id)
              .filter(Boolean)
          : undefined,
        joiningDateFrom: filters.dateRange?.from || undefined,
        joiningDateTo:   filters.dateRange?.to   || undefined,
        activeOnly:      filters.activeOnly || undefined,
        sortBy:          'name',
        sortDirection:   'ASC',
      });

      setEmployees((data.employees ?? []).map(toRow));
      setTotalCount(data.totalCount ?? 0);
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoading(false);
    }
  }, [departmentOptions, typeOptions, statusOptions, skillOptions]);

  // Fetch on mount and whenever page, pageSize, or applied filters change.
  // Runs again once the dropdown lists arrive, so name→UUID resolution works.
  useEffect(() => {
    fetchEmployees(appliedFilters, page, pageSize);
  }, [appliedFilters, page, pageSize, fetchEmployees]);

  // Auto-focus search input when popup opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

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

  // When search is committed (Enter or Search button), apply it
  function commitSearch(value) {
    setAppliedFilters((prev) => ({ ...prev, search: value }));
    setPage(1);
    setSelected(new Set());
    setSearchOpen(false);
  }

  // ── Selection ──────────────────────────────────────────────────────────────
  function handleSelectAll(checked) {
    setSelected(checked ? new Set(employees.map((r) => r.id)) : new Set());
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
  // EmployeeModal itself calls POST /employees and reports the created
  // EmployeeResponse here — refresh the current view from the server so the
  // row, code sequence, and totals stay authoritative.
  const handleSave = useCallback(() => {
    fetchEmployees(appliedFilters, page, pageSize);
  }, [fetchEmployees, appliedFilters, page, pageSize]);

  function handleToggleStatusConfirm() {
    // Toggle stays local until the PATCH endpoint is implemented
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
              {appliedFilters.search && <span className={styles.iconBtnBadge}>&nbsp;</span>}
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
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') commitSearch(searchValue); }}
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
                onClick={() => commitSearch(searchValue)}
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
        employees={employees}
        onClose={() => setStatsOpen(false)}
      />

      {/* ── Error banner ── */}
      {fetchError && (
        <div className={styles.errorBanner}>
          Failed to load employees: {fetchError}
          <button onClick={() => fetchEmployees(appliedFilters, page, pageSize)}>Retry</button>
        </div>
      )}

      {/* ── Active filter summary strip ── */}
      {(activeFilterCount > 0 || appliedFilters.search) && (
        <div className={styles.filterStrip}>
          <span className={styles.filterStripText}>
            <SlidersHorizontal size={13} />
            {activeFilterCount > 0 && appliedFilters.search
              ? `Search + ${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`
              : appliedFilters.search
              ? 'Search active'
              : `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`}
            &mdash; showing <strong>{employees.length}</strong> of <strong>{totalCount}</strong> employees
          </span>
          <button className={styles.filterStripClear} onClick={handleReset}>
            Clear all
          </button>
        </div>
      )}

      {/* ── Table ── */}
      <EmpTable
        rows={employees}
        page={page}
        pageSize={pageSize}
        totalRows={totalCount}
        selected={selected}
        loading={loading}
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
        departments={departmentOptions}
        employmentTypes={typeOptions}
        statuses={statusOptions}
        skills={skillOptions}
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
