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
  getEmployeeById,
  getEmploymentTypes,
  getStatuses,
  getSkills,
  getDepartmentsDropdown,
} from '../api/employeeApi';
import styles from './EmployeesPage.module.css';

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
  if (f.department)                       n++;
  if (f.skills.length)                    n++;
  if (f.employmentType)                   n++;
  if (f.status)                           n++;
  if (f.dateRange.from || f.dateRange.to) n++;
  if (f.activeOnly)                       n++;
  return n;
}

/** Maps a backend EmployeeResponse to the flat shape the table/drawer/modal expect */
function toRow(emp) {
  const phoneNumber = emp.phone
    ? (emp.phone.includes(' ')
        ? emp.phone.split(' ').slice(1).join('')
        : emp.phone.replace(/\D/g, ''))
    : '';
  return {
    id:               emp.employeeCode,
    uuid:             emp.id,
    employeeCode:     emp.employeeCode,
    name:             emp.name,
    email:            emp.email,
    phone:            emp.phone,
    phoneNumber,
    phoneCountryCode: 'IN',
    department:       emp.department?.name     ?? '',
    departmentId:     emp.department?.id       ?? null,
    employmentType:   emp.employmentType?.name ?? '',
    employmentTypeId: emp.employmentType?.id   ?? null,
    status:           emp.status?.name        ?? '',
    statusId:         emp.status?.id          ?? null,
    skills:           (emp.skills ?? []).map((s) => s.name),
    skillIds:         (emp.skills ?? []).map((s) => s.id),
    joiningDate:      emp.joiningDate ?? '',
    location:         emp.location ?? '',
  };
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function EmployeesPage({ initialAction, onInitialActionConsumed }) {
  // Server data
  const [employees,  setEmployees]  = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading,    setLoading]    = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // Dropdown option lists — stored in refs so the fetch callback never changes
  // identity when they arrive, preventing the double-call.
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [typeOptions,       setTypeOptions]       = useState([]);
  const [statusOptions,     setStatusOptions]     = useState([]);
  const [skillOptions,      setSkillOptions]      = useState([]);

  const deptOptsRef   = useRef([]);
  const typeOptsRef   = useRef([]);
  const statusOptsRef = useRef([]);
  const skillOptsRef  = useRef([]);

  // Keep refs in sync with state (synchronous, before the next render)
  deptOptsRef.current   = departmentOptions;
  typeOptsRef.current   = typeOptions;
  statusOptsRef.current = statusOptions;
  skillOptsRef.current  = skillOptions;

  // Filters
  const [pendingFilters, setPendingFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [page,     setPage]     = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState(new Set());

  // Panel / modal states
  const [filterOpen,  setFilterOpen]  = useState(false);
  const [statsOpen,   setStatsOpen]   = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [viewEmp,     setViewEmp]     = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError,   setViewError]   = useState(null);
  const [editEmp,     setEditEmp]     = useState(null);
  const [deleteIds,   setDeleteIds]   = useState(null);

  const searchInputRef = useRef(null);

  // ── initialAction (Quick Actions / external nav) ──────────────────────────
  useEffect(() => {
    if (initialAction === 'add') {
      setEditEmp('new');
      onInitialActionConsumed?.();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAction]);

  // ── Fetch dropdown option lists — runs once on mount ─────────────────────
  // These are only needed for the FilterDrawer UI and name→UUID resolution.
  // They must NOT be in fetchEmployees' dependency list.
  useEffect(() => {
    Promise.all([
      getDepartmentsDropdown(),
      getEmploymentTypes(),
      getStatuses(),
      getSkills(),
    ])
      .then(([depts, empTypes, stats, skills]) => {
        setDepartmentOptions(depts    ?? []);
        setTypeOptions(empTypes       ?? []);
        setStatusOptions(stats        ?? []);
        setSkillOptions(skills        ?? []);
      })
      .catch((err) => console.error('[EmployeesPage] dropdown fetch failed:', err));
  }, []); // ← empty: runs ONCE

  // ── Stable fetch callback — no option-list deps (uses refs instead) ───────
  // This ensures the callback reference never changes after mount, so the
  // useEffect below fires exactly once per [appliedFilters, page, pageSize] change.
  const fetchEmployees = useCallback(async (filters, currentPage, currentPageSize) => {
    setLoading(true);
    setFetchError(null);
    try {
      // Resolve filter names to UUIDs using the current ref values
      const data = await getAllEmployees({
        page:          currentPage,
        pageSize:      currentPageSize,
        search:        filters.search || undefined,
        department:    filters.department
          ? deptOptsRef.current.find((d) => d.name === filters.department)?.id
          : undefined,
        employmentType: filters.employmentType
          ? typeOptsRef.current.find((t) => t.name === filters.employmentType)?.id
          : undefined,
        status:        filters.status
          ? statusOptsRef.current.find((s) => s.name === filters.status)?.id
          : undefined,
        skills:        filters.skills?.length
          ? filters.skills
              .map((name) => skillOptsRef.current.find((s) => s.name === name)?.id)
              .filter(Boolean)
          : undefined,
        joiningDateFrom: filters.dateRange?.from || undefined,
        joiningDateTo:   filters.dateRange?.to   || undefined,
        activeOnly:      filters.activeOnly || undefined,
        sortBy:        'name',
        sortDirection: 'ASC',
      });
      setEmployees((data.employees ?? []).map(toRow));
      setTotalCount(data.totalCount ?? 0);
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoading(false);
    }
  }, []); // ← empty: stable forever, reads option refs at call time

  // ── Trigger fetch on mount + filter/page changes — fires ONCE per change ──
  useEffect(() => {
    fetchEmployees(appliedFilters, page, pageSize);
  }, [appliedFilters, page, pageSize, fetchEmployees]);

  // ── Auto-focus search input ───────────────────────────────────────────────
  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 50);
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
  function handlePageChange(p)     { setPage(p);      setSelected(new Set()); }
  function handlePageSizeChange(n) { setPageSize(n);  setPage(1); setSelected(new Set()); }

  // ── CRUD ───────────────────────────────────────────────────────────────────
  const handleSave = useCallback(() => {
    fetchEmployees(appliedFilters, page, pageSize);
  }, [fetchEmployees, appliedFilters, page, pageSize]);

  // ── View drawer — hydrate from GET /employees/{uuid} ──────────────────────
  // Opens immediately with the row data (instant feedback), then replaces it
  // with fresh server state so the drawer never shows stale details.
  async function openView(emp) {
    setViewEmp(emp);       // open drawer at once with existing row data
    setViewError(null);
    if (!emp.uuid) return; // no server UUID — nothing to fetch

    setViewLoading(true);
    try {
      const fresh = await getEmployeeById(emp.uuid);
      setViewEmp(toRow(fresh)); // re-map LookupValue objects → flat strings
    } catch (err) {
      setViewError(err.message);
    } finally {
      setViewLoading(false);
    }
  }

  function handleToggleStatusConfirm() {
    setSelected(new Set());
    setDeleteIds(null);
  }

  const toggleCount   = deleteIds?.length ?? 0;
  const toggleTargets = employees.filter((e) => deleteIds?.includes(e.id));
  const isActivating  = toggleTargets.length > 0 && toggleTargets.every((e) => e.status === 'Inactive');
  const toggleAction  = isActivating ? 'Activate' : 'Deactivate';

  return (
    <div className={styles.page}>

      {/* ── Page header ── */}
      <div className={styles.pageHeader}>
        <div className={styles.pageHeading}>
          <h2 className={styles.pageTitle}>Employee Management</h2>
          <p className={styles.pageSubtitle}>View, manage, search, and filter employee records.</p>
        </div>

        <div className={styles.headerActions}>
          {/* Search */}
          <div className={styles.searchWrap}>
            <button
              className={`${styles.iconBtn} ${searchOpen ? styles.iconBtnActive : ''}`}
              onClick={() => { setSearchOpen((o) => !o); setStatsOpen(false); setFilterOpen(false); }}
              title="Search Employees" aria-label="Search employees"
            >
              <Search size={18} />
              {appliedFilters.search && <span className={styles.iconBtnBadge}>&nbsp;</span>}
            </button>
          </div>

          {/* Stats */}
          <button
            className={`${styles.iconBtn} ${statsOpen ? styles.iconBtnActive : ''}`}
            onClick={() => { setStatsOpen((o) => !o); setFilterOpen(false); }}
            title="Employee Statistics" aria-label="Open statistics panel"
          >
            <BarChart2 size={18} />
          </button>

          {/* Filters */}
          <button
            className={`${styles.iconBtn} ${filterOpen ? styles.iconBtnActive : ''} ${activeFilterCount > 0 ? styles.iconBtnBadged : ''}`}
            onClick={() => { setFilterOpen((o) => !o); setStatsOpen(false); }}
            title="Filter Employees" aria-label="Open filter panel"
          >
            <SlidersHorizontal size={18} />
            {activeFilterCount > 0 && <span className={styles.iconBtnBadge}>{activeFilterCount}</span>}
          </button>

          {/* Add */}
          <button className={styles.addBtn} onClick={() => setEditEmp('new')} title="Add Employee" aria-label="Add Employee">
            <UserPlus size={16} />
            <span className={styles.addBtnLabel}>Add Employee</span>
          </button>
        </div>
      </div>

      {/* ── Search overlay ── */}
      {searchOpen && (
        <div className={styles.searchOverlay}>
          <div className={styles.searchDialog} role="search">
            <div className={styles.searchDialogHeader}>
              <span className={styles.searchDialogTitle}>Search Employees</span>
              <button className={styles.searchDialogXBtn} onClick={() => setSearchOpen(false)} aria-label="Close search">
                <X size={16} />
              </button>
            </div>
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
            <div className={styles.searchDialogFooter}>
              <button className={styles.searchDialogClearBtn} onClick={() => { setSearchValue(''); searchInputRef.current?.focus(); }} disabled={!searchValue}>
                <span>Clear</span>
              </button>
              <button className={styles.searchDialogSearchBtn} onClick={() => commitSearch(searchValue)}>
                <Search size={15} /><span>Search</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Stats bar ── */}
      <StatsDrawer open={statsOpen} employees={employees} onClose={() => setStatsOpen(false)} />

      {/* ── Error banner ── */}
      {fetchError && (
        <div className={styles.errorBanner}>
          Failed to load employees: {fetchError}
          <button onClick={() => fetchEmployees(appliedFilters, page, pageSize)}>Retry</button>
        </div>
      )}

      {/* ── Active filter strip ── */}
      {(activeFilterCount > 0 || appliedFilters.search) && (
        <div className={styles.filterStrip}>
          <span className={styles.filterStripText}>
            <SlidersHorizontal size={13} />
            {activeFilterCount > 0 && appliedFilters.search
              ? `Search + ${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`
              : appliedFilters.search ? 'Search active'
              : `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`}
            &mdash; showing <strong>{employees.length}</strong> of <strong>{totalCount}</strong> employees
          </span>
          <button className={styles.filterStripClear} onClick={handleReset}>Clear all</button>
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
        onView={openView}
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

      {/* ── View error banner ── */}
      {viewError && (
        <div className={styles.errorBanner}>
          Failed to load employee details: {viewError}
        </div>
      )}

      {/* ── View drawer ── */}
      <ViewDrawer
        employee={viewEmp}
        loading={viewLoading}
        onClose={() => { setViewEmp(null); setViewError(null); }}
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

      {/* ── Toggle status confirmation ── */}
      <ConfirmDialog
        open={!!deleteIds}
        variant={isActivating ? 'success' : 'danger'}
        title={toggleCount > 1 ? `${toggleAction} ${toggleCount} employees?` : `${toggleAction} employee?`}
        message={isActivating
          ? (toggleCount > 1 ? `You are about to activate ${toggleCount} employees. They will be marked as Active.` : 'You are about to activate this employee. They will be marked as Active.')
          : (toggleCount > 1 ? `You are about to deactivate ${toggleCount} employees. They will be marked as Inactive.` : 'You are about to deactivate this employee. They will be marked as Inactive.')}
        confirmLabel={toggleAction}
        onConfirm={handleToggleStatusConfirm}
        onCancel={() => setDeleteIds(null)}
      />
    </div>
  );
}
