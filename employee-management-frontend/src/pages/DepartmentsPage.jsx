import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import {
  Building2, CheckCircle, XCircle, Users, Plus,
  Search, RotateCcw, X,
  BarChart2, SlidersHorizontal,
} from 'lucide-react';
import { EMPLOYEES } from '../data/employeeData';
import { INITIAL_DEPARTMENTS, nextDeptId, getManagerEmployees } from '../data/departmentData';
import { createDepartment } from '../api/departmentApi';
import DeptTable      from '../components/departments/DeptTable';
import DeptModal      from '../components/departments/DeptModal';
import DeptViewDrawer from '../components/departments/DeptViewDrawer';
import SearchSelect   from '../components/ui/SearchSelect';
import styles         from './DepartmentsPage.module.css';

// ─── Filter helpers ───────────────────────────────────────────────────────────
const DEFAULT_FILTERS = { search: '', status: '', managerId: '', sortBy: 'name' };

function countActiveFilters(f) {
  let n = 0;
  // search is excluded — it has its own standalone UI
  if (f.status)     n++;
  if (f.managerId)  n++;
  if (f.sortBy !== 'name') n++;
  return n;
}

function applyFilters(depts, f, employees) {
  let list = [...depts];
  if (f.search) {
    const q = f.search.toLowerCase();
    list = list.filter((d) => {
      if (d.name.toLowerCase().includes(q))     return true;
      if (d.id.toLowerCase().includes(q))       return true;
      if (d.location?.toLowerCase().includes(q)) return true;
      if (d.status?.toLowerCase().includes(q))  return true;
      // match by employee name in this department
      const mgr = employees.find((e) => e.id === d.managerId);
      if (mgr?.name.toLowerCase().includes(q))  return true;
      const hasEmp = employees.some(
        (e) => e.department === d.name && e.name.toLowerCase().includes(q)
      );
      return hasEmp;
    });
  }
  if (f.status)    list = list.filter((d) => d.status === f.status);
  if (f.managerId) list = list.filter((d) => d.managerId === f.managerId);
  const empCount = (name) => employees.filter((e) => e.department === name).length;
  list.sort((a, b) => {
    if (f.sortBy === 'employeeCount') return empCount(b.name) - empCount(a.name);
    if (f.sortBy === 'createdDate')   return new Date(a.createdDate) - new Date(b.createdDate);
    return a.name.localeCompare(b.name);
  });
  return list;
}

// ─── Statistics bar (inline, identical pattern to Employees page) ────────────
function StatsBar({ open, departments, employees, onClose }) {
  if (!open) return null;

  const total    = departments.length;
  const active   = departments.filter((d) => d.status === 'Active').length;
  const inactive = departments.filter((d) => d.status === 'Inactive').length;
  const empTotal = employees.length;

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
function FilterModal({ open, pending, onChange, onApply, onReset, onClose, managerOptions }) {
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

          {/* Row 1: Status + Manager side by side */}
          <div className={styles.filterGrid}>
            {/* Status */}
            <div className={styles.filterField}>
              <label className={styles.filterLabel}>Department Status</label>
              <select className={styles.filterSelect} value={pending.status} onChange={(e) => set('status', e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Manager */}
            <div className={styles.filterField}>
              <label className={styles.filterLabel}>Department Manager</label>
              <SearchSelect
                options={[
                  { value: '', label: 'All Managers' },
                  ...managerOptions.map((e) => ({ value: e.id, label: `${e.name} — ${e.designation}` })),
                ]}
                value={pending.managerId}
                onChange={(v) => set('managerId', v)}
                placeholder="All Managers"
                searchPlaceholder="Search managers…"
              />
            </div>
          </div>

          {/* Row 2: Sort By — full width */}
          <div className={styles.filterField}>
            <label className={styles.filterLabel}>Sort By</label>
            <select className={styles.filterSelect} value={pending.sortBy} onChange={(e) => set('sortBy', e.target.value)}>
              <option value="name">Department Name</option>
              <option value="employeeCount">Employee Count</option>
              <option value="createdDate">Created Date</option>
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
function ToggleStatusDialog({ open, departments, toggleIds, employees, onConfirm, onCancel }) {
  if (!open || !toggleIds) return null;

  const targets    = departments.filter((d) => toggleIds.includes(d.id));
  const isActivating = targets.length > 0 && targets.every((d) => d.status === 'Inactive');
  const names      = targets.map((d) => d.name).join(', ');
  const action     = isActivating ? 'Activate' : 'Deactivate';
  const empCount   = targets.reduce(
    (sum, d) => sum + employees.filter((e) => e.department === d.name).length, 0
  );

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
              You are about to activate <strong>{names}</strong>.
              {empCount > 0 && <> The {empCount} employee{empCount > 1 ? 's' : ''} in {targets.length > 1 ? 'these departments' : 'this department'} will also be activated.</>}
            </>
          ) : (
            <>
              You are about to deactivate <strong>{names}</strong>.
              {empCount > 0 && <> The {empCount} employee{empCount > 1 ? 's' : ''} in {targets.length > 1 ? 'these departments' : 'this department'} will also be deactivated.</>}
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
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [employees]                   = useState(EMPLOYEES);

  // applied filters drive the table; pending filters live in the popup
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
  const [deleteIds,   setDeleteIds]   = useState(null);

  const searchWrapRef  = useRef(null);
  const searchInputRef = useRef(null);

  // ── Auto-focus search input when popup opens ──────────────────────────────
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  // ── Derived ──────────────────────────────────────────────────────────────
  const filtered = useMemo(
    () => applyFilters(departments, { ...appliedFilters, search: searchValue }, employees),
    [departments, appliedFilters, searchValue, employees]
  );
  const pageRows = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );
  const summary = useMemo(() => ({
    total:    departments.length,
    active:   departments.filter((d) => d.status === 'Active').length,
    inactive: departments.filter((d) => d.status === 'Inactive').length,
    empTotal: employees.length,
  }), [departments, employees]);

  // managers only — designation-based, consistent with DeptModal
  const managerOptions = useMemo(
    () => getManagerEmployees(employees, departments),
    [employees, departments]
  );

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

  // ── Selection ────────────────────────────────────────────────────────────
  function handleSelectAll(checked) {
    setSelected(checked ? new Set(pageRows.map((r) => r.id)) : new Set());
  }
  function handleSelectOne(id, checked) {
    setSelected((prev) => {
      const n = new Set(prev);
      checked ? n.add(id) : n.delete(id);
      return n;
    });
  }

  // ── Pagination ────────────────────────────────────────────────────────────
  function handlePageChange(p)     { setPage(p);    setSelected(new Set()); }
  function handlePageSizeChange(n) { setPageSize(n); setPage(1); setSelected(new Set()); }

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const handleSave = useCallback(async (form) => {
    if (modalMode === 'edit' && editTarget) {
      // Edit stays local (PUT not implemented yet)
      setDepartments((prev) =>
        prev.map((d) => d.id === editTarget.id ? { ...d, ...form } : d)
      );
      setModalOpen(false);
      return;
    }

    // Add — call the backend
    setModalLoading(true);
    setModalApiError(null);
    try {
      const payload = {
        name:        form.name.trim(),
        description: form.description?.trim() || undefined,
        location:    form.location?.trim()    || undefined,
        isActive:    form.status === 'Active',
      };
      const created = await createDepartment(payload);

      // Map the DepartmentResponse from the backend into the local shape the
      // table and other components expect, filling optional fields with defaults.
      setDepartments((prev) => [
        ...prev,
        {
          id:          created.departmentCode,
          name:        created.name,
          description: created.description ?? '',
          location:    created.location    ?? '',
          managerId:   '',
          createdDate: created.createdOn
            ? created.createdOn.slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          status: created.isActive !== false ? 'Active' : 'Inactive',
        },
      ]);
      setModalOpen(false);
    } catch (err) {
      setModalApiError(err.message);
    } finally {
      setModalLoading(false);
    }
  }, [modalMode, editTarget]);

  function handleToggleStatusConfirm() {
    const targets = departments.filter((d) => deleteIds.includes(d.id));
    const isActivating = targets.every((d) => d.status === 'Inactive');
    const newStatus = isActivating ? 'Active' : 'Inactive';

    // Toggle department status
    setDepartments((prev) =>
      prev.map((d) => deleteIds.includes(d.id) ? { ...d, status: newStatus } : d)
    );

    setSelected(new Set());
    setDeleteIds(null);
  }

  function openAdd()       { setModalMode('add');  setEditTarget(null); setModalApiError(null); setModalOpen(true); }
  function openEdit(dept)  { setModalMode('edit'); setEditTarget(dept); setModalApiError(null); setModalOpen(true); }

  // ── Popup toggles (mirror Employees page pattern) ─────────────────────────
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
            Manage departments, department managers, locations, and employee distribution.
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
              {searchValue && <span className={styles.iconBtnBadge}>&nbsp;</span>}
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

      {/* ── Search overlay + centered dialog (rendered at page level) ── */}
      {searchOpen && (
        <div className={styles.searchOverlay}>
          <div
            className={styles.searchDialog}
            role="search"
          >
            {/* Header: title + X close button */}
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

            {/* Input row */}
            <div className={styles.searchDialogInputRow}>
              <Search size={16} className={styles.searchDialogIcon} />
              <input
                ref={searchInputRef}
                className={styles.searchDialogInput}
                type="text"
                placeholder="Search by name, ID, manager, or employee…"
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
      <StatsBar
        open={statsOpen}
        departments={departments}
        employees={employees}
        onClose={() => setStatsOpen(false)}
      />

      {/* ── Active filter strip (shown when filters are applied) ── */}
      {(activeFilterCount > 0 || searchValue) && (
        <div className={styles.filterStrip}>
          <span className={styles.filterStripText}>
            <SlidersHorizontal size={13} />
            {activeFilterCount > 0 && searchValue
              ? `Search + ${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`
              : searchValue
              ? 'Search active'
              : `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active`}
            &mdash; showing <strong>{filtered.length}</strong> of <strong>{departments.length}</strong> departments
          </span>
          <button className={styles.filterStripClear} onClick={handleReset}>
            Clear all
          </button>
        </div>
      )}

      {/* ── Department table ── */}
      <DeptTable
        rows={pageRows}
        page={page}
        pageSize={pageSize}
        totalRows={filtered.length}
        selected={selected}
        employees={employees}
        onSelectAll={handleSelectAll}
        onSelectOne={handleSelectOne}
        onView={(dept) => setViewTarget(dept)}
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
        managerOptions={managerOptions}
      />

      {/* ── Add / Edit modal ── */}
      <DeptModal
        open={modalOpen}
        mode={modalMode}
        department={editTarget}
        employees={employees}
        onClose={() => { setModalOpen(false); setModalApiError(null); }}
        onSave={handleSave}
        loading={modalLoading}
        apiError={modalApiError}
      />

      {/* ── View drawer ── */}
      <DeptViewDrawer
        department={viewTarget}
        managerName={
          viewTarget
            ? (employees.find((e) => e.id === viewTarget.managerId)?.name ?? '—')
            : null
        }
        employees={employees}
        onClose={() => setViewTarget(null)}
        onEdit={(dept) => { setViewTarget(null); openEdit(dept); }}
      />

      {/* ── Toggle status dialog ── */}
      <ToggleStatusDialog
        open={!!deleteIds}
        departments={departments}
        toggleIds={deleteIds}
        employees={employees}
        onConfirm={handleToggleStatusConfirm}
        onCancel={() => setDeleteIds(null)}
      />
    </div>
  );
}
