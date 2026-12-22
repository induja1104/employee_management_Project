import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Building2, CheckCircle, XCircle, Users, Plus,
  Search, RotateCcw, X,
  BarChart2, SlidersHorizontal,
} from 'lucide-react';
import { activateDepartment, deactivateDepartment, createDepartment, getAllDepartments, getDepartmentById, patchDepartment } from '../api/departmentApi';
import { getAllEmployees } from '../api/employeeApi';
import DeptTable      from '../components/departments/DeptTable';
import DeptModal      from '../components/departments/DeptModal';
import DeptViewDrawer from '../components/departments/DeptViewDrawer';
import Toast          from '../components/ui/Toast';
import styles         from './DepartmentsPage.module.css';

// ─── Filter helpers ───────────────────────────────────────────────────────────
const DEFAULT_FILTERS = { search: '', status: '', sortBy: 'name', sortDirection: 'ASC', includeInactive: true };

function countActiveFilters(f) {
  let n = 0;
  if (f.status)                n++;
  if (f.sortBy !== 'name')     n++;
  return n;
}

/** Maps a backend DepartmentResponse to the shape the table/drawer expect */
function toRow(dept) {
  return {
    id:            dept.departmentCode,
    uuid:          dept.id,
    name:          dept.name,
    description:   dept.description ?? '',
    location:      dept.location    ?? '',
    createdDate:   dept.createdOn ? dept.createdOn.slice(0, 10) : '',
    status:        (dept.active ?? dept.isActive) === true ? 'Active' : 'Inactive',
    employeeCount: dept.employeeCount ?? 0,
  };
}

// ─── Statistics bar ───────────────────────────────────────────────────────────
function StatsBar({ open, departments, onClose }) {
  if (!open) return null;

  const total      = departments.length;
  const active     = departments.filter((d) => d.status === 'Active').length;
  const inactive   = departments.filter((d) => d.status === 'Inactive').length;
  const empTotal   = departments.reduce((sum, d) => sum + (d.employeeCount ?? 0), 0);

  const ITEMS = [
    { icon: Building2,   label: 'Total Departments',    value: total,    color: '#4f46e5' },
    { icon: CheckCircle, label: 'Active Departments',   value: active,   color: '#10b981' },
    { icon: XCircle,     label: 'Inactive Departments', value: inactive, color: '#ef4444' },
    { icon: Users,       label: 'Total Employees',      value: empTotal, color: '#f59e0b' },
  ];

  return (
    <div className={styles.statsBar} role="region" aria-label="Department statistics">
      <div className={styles.statsItems}>
        {ITEMS.map(({ icon: Icon, label, value, color }, idx) => (
          <div key={label} className={styles.statsItem}>
            {idx > 0 && <span className={styles.statsDivider} />}
            <div className={styles.statsIconWrap} style={{ '--sc': color }}>
              <Icon size={18} />
            </div>
            <div className={styles.statsText}>
              <span className={styles.statsValue} style={{ color }}>{value}</span>
              <span className={styles.statsLabel}>{label}</span>
            </div>
          </div>
        ))}
      </div>
      <button className={styles.statsCloseBtn} onClick={onClose} aria-label="Close statistics">
        <X size={15} />
      </button>
    </div>
  );
}

// ─── Filter popup ─────────────────────────────────────────────────────────────
function FilterModal({ open, pending, onChange, onApply, onReset, onClose }) {
  if (!open) return null;

  function set(key, val) { onChange({ ...pending, [key]: val }); }

  function handleApply() { onApply(); onClose(); }
  function handleReset()  { onReset(); }

  const activeCount = countActiveFilters(pending);

  return (
    <div className={styles.filterOverlay} onClick={onClose}>
      <div className={styles.filterModal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* Header */}
        <div className={styles.filterModalHeader}>
          <div className={styles.filterModalHeaderLeft}>
            <div className={styles.filterModalHeaderIcon}><SlidersHorizontal size={16} /></div>
            <div>
              <h2 className={styles.filterModalTitle}>Filter Departments</h2>
              <p className={styles.filterModalSubtitle}>
                {activeCount > 0 ? `${activeCount} filter${activeCount > 1 ? 's' : ''} active` : 'No filters applied'}
              </p>
            </div>
          </div>
          <button className={styles.filterModalCloseBtn} onClick={onClose} aria-label="Close filters">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.filterBody}>

          {/* Status — full width */}
          <div className={styles.filterField}>
            <label className={styles.filterLabel}>Department Status</label>
            <select className={styles.filterSelect} value={pending.status} onChange={(e) => set('status', e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Sort By — full width */}
          <div className={styles.filterField}>
            <label className={styles.filterLabel}>Sort By</label>
            <select className={styles.filterSelect} value={pending.sortBy} onChange={(e) => set('sortBy', e.target.value)}>
              <option value="name">Department Name</option>
              <option value="departmentCode">Department Code</option>
              <option value="createdOn">Created Date</option>
            </select>
          </div>

          {/* Sort Direction — full width */}
          <div className={styles.filterField}>
            <label className={styles.filterLabel}>Sort Direction</label>
            <select className={styles.filterSelect} value={pending.sortDirection} onChange={(e) => set('sortDirection', e.target.value)}>
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.filterFooter}>
          {/* X close — visible on mobile only */}
          <button className={styles.filterCloseIconBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
          <button className={styles.filterResetBtn} onClick={handleReset}>
            <RotateCcw size={14} />
            Reset
          </button>
          <div className={styles.filterFooterRight}>
            <button className={styles.filterCancelBtn} onClick={onClose}>Cancel</button>
            <button className={styles.filterApplyBtn} onClick={handleApply}>
              Apply
              {activeCount > 0 && (
                <span className={styles.applyBadge}>{activeCount}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Deactivate / Activate guard dialog ──────────────────────────────────────
function ToggleStatusDialog({ open, departments, toggleIds, onConfirm, onCancel }) {
  if (!open || !toggleIds) return null;

  // toggleIds now contains UUIDs — match on d.uuid
  const targets    = departments.filter((d) => toggleIds.includes(d.uuid));
  const isActivating = targets.length > 0 && targets.every((d) => d.status === 'Inactive');
  const names      = targets.map((d) => d.name).join(', ');
  const action     = isActivating ? 'Activate' : 'Deactivate';

  return (
    <div className={styles.dlgOverlay} onClick={onCancel}>
      <div className={styles.dlg} onClick={(e) => e.stopPropagation()} role="alertdialog">

        <button className={styles.dlgClose} onClick={onCancel}><X size={15} /></button>
        <h2 className={styles.dlgTitle}>
          {toggleIds.length > 1 ? `${action} ${toggleIds.length} departments?` : `${action} department?`}
        </h2>
        <p className={styles.dlgMsg}>
          {isActivating ? (
            <>
              You are about to activate <strong>{names}</strong>. Editing and new
              employee assignments will be enabled again. No employee records are changed.
            </>
          ) : (
            <>
              You are about to deactivate <strong>{names}</strong>. It cannot be edited
              and cannot take new employee assignments until reactivated. Employees already
              assigned keep their assignment; no employee records are changed.
            </>
          )}
        </p>
        <div className={styles.dlgActions}>
          <button className={styles.dlgCancel} onClick={onCancel}>Cancel</button>
          <button
            className={isActivating ? styles.dlgActivate : styles.dlgDeactivate}
            onClick={onConfirm}
          >
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DepartmentsPage() {
  // ── API-driven department state ───────────────────────────────────────────
  const [departments, setDepartments] = useState([]);   // current page rows (mapped)
  const [totalCount,  setTotalCount]  = useState(0);
  const [totalPages,  setTotalPages]  = useState(0);
  const [loading,     setLoading]     = useState(false);
  const [fetchError,  setFetchError]  = useState(null);

  // applied filters drive the API call; pending filters live in the popup
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [pendingFilters, setPendingFilters] = useState(DEFAULT_FILTERS);

  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selected, setSelected] = useState(new Set());

  // popup / modal / drawer open states
  const [statsOpen,   setStatsOpen]   = useState(false);
  const [filterOpen,  setFilterOpen]  = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [modalOpen,   setModalOpen]   = useState(false);
  const [modalMode,   setModalMode]   = useState('add');
  const [editTarget,  setEditTarget]  = useState(null);
  const [modalLoading,  setModalLoading]  = useState(false);
  const [modalApiError, setModalApiError] = useState(null);
  const [viewTarget,  setViewTarget]  = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError,   setViewError]   = useState(null);
  const [viewEmployees,        setViewEmployees]        = useState([]);
  const [viewEmployeesLoading, setViewEmployeesLoading] = useState(false);
  const [deleteIds,   setDeleteIds]   = useState(null);

  // ── Toast notification ────────────────────────────────────────────────────
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  function showToast(message, type = 'info') {
    setToast({ visible: true, message, type });
  }
  function hideToast() {
    setToast((t) => ({ ...t, visible: false }));
  }

  const searchWrapRef  = useRef(null);
  const searchInputRef = useRef(null);

  // ── Fetch from API ────────────────────────────────────────────────────────
  const fetchDepartments = useCallback(async (filters, currentPage, currentPageSize) => {
    setLoading(true);
    setFetchError(null);
    try {
      // includeInactive logic:
      // - no status filter → show all (active + inactive)
      // - Active filter    → show only active
      // - Inactive filter  → includeInactive: true, narrow client-side
      const includeInactive = filters.status === 'Active' ? false : true;

      const data = await getAllDepartments({
        page:            currentPage,
        pageSize:        currentPageSize,
        search:          filters.search || undefined,
        includeInactive: includeInactive,
        sortBy:          filters.sortBy       || 'name',
        sortDirection:   filters.sortDirection || 'ASC',
      });

      let rows = (data.departments ?? []).map(toRow);

      // When filtering for Inactive only, narrow the already-fetched rows
      if (filters.status === 'Inactive') {
        rows = rows.filter((d) => d.status === 'Inactive');
      }

      setDepartments(rows);
      setTotalCount(data.totalCount  ?? 0);
      setTotalPages(data.totalPages  ?? 0);
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount and whenever page, pageSize, or applied filters change
  useEffect(() => {
    fetchDepartments(appliedFilters, page, pageSize);
  }, [appliedFilters, page, pageSize, fetchDepartments]);

  // Auto-focus search input when popup opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  // ── Derived summary counts (from current page rows) ───────────────────────
  const summary = {
    total:    totalCount,
    active:   departments.filter((d) => d.status === 'Active').length,
    inactive: departments.filter((d) => d.status === 'Inactive').length,
    empTotal: departments.reduce((sum, d) => sum + (d.employeeCount ?? 0), 0),
  };

  const activeFilterCount = countActiveFilters(appliedFilters);

  // ── Filter handlers ───────────────────────────────────────────────────────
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

  // ── Selection ────────────────────────────────────────────────────────────
  function handleSelectAll(checked) {
    setSelected(checked ? new Set(departments.map((r) => r.id)) : new Set());
  }
  function handleSelectOne(id, checked) {
    setSelected((prev) => {
      const n = new Set(prev);
      checked ? n.add(id) : n.delete(id);
      return n;
    });
  }

  // ── Pagination ────────────────────────────────────────────────────────────
  function handlePageChange(p)     { setPage(p);     setSelected(new Set()); }
  function handlePageSizeChange(n) { setPageSize(n); setPage(1); setSelected(new Set()); }

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const handleSave = useCallback(async (form) => {
    // PATCH sends only business fields — status never round-trips through the
    // edit form. Absent description/location keep their stored values, and a
    // blank string clears the stored value server-side.
    const payload = {
      name:        form.name.trim(),
      description: form.description?.trim() || undefined,
      location:    form.location?.trim()    || undefined,
    };

    // ── Edit — PATCH /departments/{uuid}, then refresh the list ──
    if (modalMode === 'edit' && editTarget) {
      if (!editTarget.uuid) {
        setModalApiError('Cannot update this department — missing server id.');
        return;
      }

      setModalLoading(true);
      setModalApiError(null);
      try {
        await patchDepartment(editTarget.uuid, payload);
        setModalOpen(false);
        fetchDepartments(appliedFilters, page, pageSize);
      } catch (err) {
        setModalApiError(err.message);
      } finally {
        setModalLoading(false);
      }
      return;
    }

    // Add — call the backend, then refresh the list
    setModalLoading(true);
    setModalApiError(null);
    try {
      await createDepartment({ ...payload, isActive: form.status !== 'Inactive' });
      setModalOpen(false);
      // Refresh current page so the new department appears
      fetchDepartments(appliedFilters, page, pageSize);
    } catch (err) {
      setModalApiError(err.message);
    } finally {
      setModalLoading(false);
    }
  }, [modalMode, editTarget, appliedFilters, page, pageSize, fetchDepartments]);

  function handleToggleStatusConfirm() {
    // Activate/deactivate — PATCH /departments/{uuid} with isActive only.
    // Each selected row is toggled to the inverse of its current status, so a
    // mixed selection activates the inactive rows and vice versa. Employee
    // records are never touched by this action.
    const targets = departments.filter((d) => deleteIds?.includes(d.uuid));

    setSelected(new Set());
    setDeleteIds(null);

    if (targets.length === 0) return;

    // Determine action and toast message up-front from the row data we already
    // have — capture as plain strings so the async closure never reads stale state.
    const isActivating = targets.every((d) => d.status === 'Inactive');
    const toastType    = isActivating ? 'activate' : 'deactivate';
    const actionWord   = isActivating ? 'activated' : 'deactivated';
    const firstName    = targets[0].name;
    const toastMessage = targets.length === 1
      ? `"${firstName}" ${actionWord}`
      : `${targets.length} departments ${actionWord}`;

    const patches = targets.map((d) => ({
      uuid:     d.uuid,
      isActive: d.status !== 'Active',
    }));

    (async () => {
      setLoading(true);
      setFetchError(null);
      try {
        await Promise.all(patches.map(({ uuid, isActive }) =>
          isActive ? activateDepartment(uuid) : deactivateDepartment(uuid)
        ));
        await fetchDepartments(appliedFilters, page, pageSize);
        showToast(toastMessage, toastType);
      } catch (err) {
        setFetchError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }

  function openAdd()       { setModalMode('add');  setEditTarget(null); setModalApiError(null); setModalOpen(true); }
  function openEdit(dept)  { setModalMode('edit'); setEditTarget(dept); setModalApiError(null); setModalOpen(true); }

  // ── View drawer — hydrate from GET /departments/{uuid} ────────────────────
  // Opens immediately with the row data, then replaces it with the fresh
  // server response so the drawer never shows stale details.
  async function openView(dept) {
    setViewTarget(dept);
    setViewError(null);
    setViewEmployees([]);
    if (!dept.uuid) return;

    // Fetch fresh department details and its employees in parallel.
    setViewLoading(true);
    setViewEmployeesLoading(true);
    try {
      const [fresh, empData] = await Promise.all([
        getDepartmentById(dept.uuid),
        getAllEmployees({ department: dept.uuid, pageSize: 1000, sortBy: 'name', sortDirection: 'ASC' }),
      ]);
      setViewTarget(toRow(fresh));
      setViewEmployees(empData.employees ?? []);
    } catch (err) {
      setViewError(err.message);
    } finally {
      setViewLoading(false);
      setViewEmployeesLoading(false);
    }
  }

  // ── Popup toggles ─────────────────────────────────────────────────────────
  function toggleStats()  { setStatsOpen((o) => !o);  setFilterOpen(false); }
  function toggleFilter() { setFilterOpen((o) => !o); setStatsOpen(false);  }
  function toggleSearch() {
    setSearchOpen((o) => !o);
    setStatsOpen(false);
    setFilterOpen(false);
  }

  return (
    <div className={styles.page}>

      {/* ── Page header ── */}
      <div className={styles.pageHeader}>
        <div className={styles.pageHeading}>
          <h2 className={styles.pageTitle}>Department Management</h2>
          <p className={styles.pageSubtitle}>
            Manage departments, locations, and employee distribution.
          </p>
        </div>

        <div className={styles.headerActions}>
          {/* Search icon button */}
          <div className={styles.searchWrap} ref={searchWrapRef}>
            <button
              className={`${styles.iconBtn} ${searchOpen ? styles.iconBtnActive : ''}`}
              onClick={toggleSearch}
              title="Search Departments"
              aria-label="Search departments"
            >
              <Search size={18} />
              {appliedFilters.search && <span className={styles.iconBtnBadge}>&nbsp;</span>}
            </button>
          </div>

          {/* Statistics icon button */}
          <button
            className={`${styles.iconBtn} ${statsOpen ? styles.iconBtnActive : ''}`}
            onClick={toggleStats}
            title="Department Statistics"
            aria-label="Open department statistics"
          >
            <BarChart2 size={18} />
          </button>

          {/* Filter icon button */}
          <button
            className={`${styles.iconBtn} ${filterOpen ? styles.iconBtnActive : ''}`}
            onClick={toggleFilter}
            title="Filter Departments"
            aria-label="Open filter panel"
          >
            <SlidersHorizontal size={18} />
            {activeFilterCount > 0 && (
              <span className={styles.iconBtnBadge}>{activeFilterCount}</span>
            )}
          </button>

          {/* Add Department */}
          <button
            className={styles.addBtn}
            onClick={openAdd}
            title="Add Department"
            aria-label="Add Department"
          >
            <Plus size={16} />
            <span className={styles.addBtnLabel}>Add Department</span>
          </button>
        </div>
      </div>

      {/* ── Search overlay ── */}
      {searchOpen && (
        <div className={styles.searchOverlay}>
          <div className={styles.searchDialog} role="search">
            <div className={styles.searchDialogHeader}>
              <span className={styles.searchDialogTitle}>Search Departments</span>
              <button
                className={styles.searchDialogXBtn}
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </div>
            <div className={styles.searchDialogInputRow}>
              <Search size={16} className={styles.searchDialogIcon} />
              <input
                ref={searchInputRef}
                className={styles.searchDialogInput}
                type="text"
                placeholder="Search by name or department code…"
                value={searchValue}
                autoFocus
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') commitSearch(searchValue); }}
              />
            </div>
            <div className={styles.searchDialogFooter}>
              <button
                className={styles.searchDialogClearBtn}
                onClick={() => { setSearchValue(''); searchInputRef.current?.focus(); }}
                disabled={!searchValue}
                aria-label="Clear search"
              >
                <span>Clear</span>
              </button>
              <button
                className={styles.searchDialogSearchBtn}
                onClick={() => commitSearch(searchValue)}
                aria-label="Apply search"
              >
                <Search size={15} />
                <span>Search</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Stats bar ── */}
      <StatsBar
        open={statsOpen}
        departments={departments}
        onClose={() => setStatsOpen(false)}
      />

      {/* ── Error banner ── */}
      {fetchError && (
        <div className={styles.errorBanner}>
          Failed to load departments: {fetchError}
          <button onClick={() => fetchDepartments(appliedFilters, page, pageSize)}>Retry</button>
        </div>
      )}

      {/* ── Active filter strip ── */}
      {(activeFilterCount > 0 || appliedFilters.search) && (
        <div className={styles.filterStrip}>
          <span className={styles.filterStripText}>
            <SlidersHorizontal size={13} />
            {activeFilterCount > 0 && appliedFilters.search
              ? `Search + ${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`
              : appliedFilters.search
              ? 'Search active'
              : `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`}
            &mdash; showing <strong>{departments.length}</strong> of <strong>{totalCount}</strong> departments
          </span>
          <button className={styles.filterStripClear} onClick={handleReset}>
            Clear all
          </button>
        </div>
      )}

      {/* ── Department table ── */}
      <DeptTable
        rows={departments}
        page={page}
        pageSize={pageSize}
        totalRows={totalCount}
        selected={selected}
        loading={loading}
        onSelectAll={handleSelectAll}
        onSelectOne={handleSelectOne}
        onView={openView}
        onEdit={openEdit}
        onToggleStatus={(ids) => setDeleteIds(ids)}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />

      {/* ── Filter popup ── */}
      <FilterModal
        open={filterOpen}
        pending={pendingFilters}
        onChange={setPendingFilters}
        onApply={handleApply}
        onReset={handleReset}
        onClose={() => setFilterOpen(false)}
      />

      {/* ── Add / Edit modal ── */}
      <DeptModal
        open={modalOpen}
        mode={modalMode}
        department={editTarget}
        onClose={() => { setModalOpen(false); setModalApiError(null); }}
        onSave={handleSave}
        loading={modalLoading}
        apiError={modalApiError}
      />

      {/* ── View drawer error banner ── */}
      {viewError && (
        <div className={styles.errorBanner}>
          Failed to load department details: {viewError}
        </div>
      )}

      {/* ── View drawer ── */}
      <DeptViewDrawer
        department={viewTarget}
        loading={viewLoading}
        employees={viewEmployees}
        employeesLoading={viewEmployeesLoading}
        onClose={() => { setViewTarget(null); setViewEmployees([]); }}
        onEdit={(dept) => { setViewTarget(null); setViewEmployees([]); openEdit(dept); }}
      />

      {/* ── Toggle status dialog ── */}
      <ToggleStatusDialog
        open={!!deleteIds}
        departments={departments}
        toggleIds={deleteIds}
        onConfirm={handleToggleStatusConfirm}
        onCancel={() => setDeleteIds(null)}
      />

      {/* ── Toast notification ── */}
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />
    </div>
  );
}