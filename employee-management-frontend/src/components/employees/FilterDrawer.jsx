import { X, SlidersHorizontal, RotateCcw } from 'lucide-react';
import MultiSelect     from '../ui/MultiSelect';
import DateRangePicker from '../ui/DateRangePicker';
import Toggle          from '../ui/Toggle';
import {
  EMPLOYMENT_TYPES,
  ALL_SKILLS,
  STATUSES,
} from '../../data/employeeData';
import styles from './FilterDrawer.module.css';

const FILTER_DEPARTMENTS = [
  'Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales',
];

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

export default function FilterDrawer({ open, filters, onChange, onApply, onReset, onClose }) {
  if (!open) return null;

  function set(key, val) { onChange({ ...filters, [key]: val }); }

  const activeCount = countActive(filters);

  function handleApply() { onApply(); onClose(); }
  function handleReset()  { onReset(); }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
        aria-label="Filter employees"
      >
        {/* ── Header ── */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <SlidersHorizontal size={16} />
            </div>
            <div>
              <h2 className={styles.title}>Filter Employees</h2>
              <p className={styles.subtitle}>
                {activeCount > 0
                  ? `${activeCount} filter${activeCount > 1 ? 's' : ''} active`
                  : 'No filters applied'}
              </p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close filters">
            <X size={18} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className={styles.body}>

          {/* Department + Skills — side by side in one row */}
          <section className={styles.section}>
            <div className={styles.splitRow}>
              <div className={styles.splitCol}>
                <label className={styles.sectionLabel}>Department</label>
                <select
                  className={styles.select}
                  value={filters.department}
                  onChange={(e) => set('department', e.target.value)}
                >
                  <option value="">All Departments</option>
                  {FILTER_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className={styles.splitCol}>
                <label className={styles.sectionLabel}>Skills</label>
                <MultiSelect
                  options={ALL_SKILLS}
                  value={filters.skills}
                  onChange={(v) => set('skills', v)}
                  placeholder="Select one or more skills…"
                />
              </div>
            </div>
          </section>

          <div className={styles.divider} />

          {/* Employment type — radio */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Employment Type</label>
            <div className={styles.radioGroup}>
              {['', ...EMPLOYMENT_TYPES].map((t) => {
                const id      = `emptype-radio-${t || 'all'}`;
                const checked = filters.employmentType === t;
                return (
                  <label
                    key={id}
                    htmlFor={id}
                    className={`${styles.radioLabel} ${checked ? styles.radioLabelActive : ''}`}
                  >
                    <input
                      type="radio"
                      id={id}
                      name="drawer-empType"
                      value={t}
                      checked={checked}
                      onChange={() => set('employmentType', t)}
                      className={styles.radioInput}
                    />
                    <span className={`${styles.radioCircle} ${checked ? styles.radioCircleChecked : ''}`}>
                      {checked && <span className={styles.radioDot} />}
                    </span>
                    <span className={styles.radioText}>{t === '' ? 'All Types' : t}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <div className={styles.divider} />

          {/* Status — radio buttons, single select */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Employee Status</label>
            <div className={styles.radioGroup}>
              {['', ...STATUSES].map((s) => {
                const id      = `status-radio-${s || 'all'}`;
                const checked = filters.status === s;
                return (
                  <label
                    key={id}
                    htmlFor={id}
                    className={`${styles.radioLabel} ${checked ? styles.radioLabelActive : ''} ${s === 'Active' && checked ? styles.radioLabelSuccess : ''} ${s === 'Inactive' && checked ? styles.radioLabelDanger : ''} ${s === 'On Leave' && checked ? styles.radioLabelWarning : ''}`}
                  >
                    <input
                      type="radio"
                      id={id}
                      name="filter-status"
                      value={s}
                      checked={checked}
                      onChange={() => set('status', s)}
                      className={styles.radioInput}
                    />
                    <span className={`${styles.radioCircle} ${checked ? styles.radioCircleChecked : ''} ${s === 'Active' && checked ? styles.radioCircleSuccess : ''} ${s === 'Inactive' && checked ? styles.radioCircleDanger : ''} ${s === 'On Leave' && checked ? styles.radioCircleWarning : ''}`}>
                      {checked && <span className={styles.radioDot} />}
                    </span>
                    <span className={styles.radioText}>{s === '' ? 'All' : s}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <div className={styles.divider} />

          {/* Date range */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Joining Date Range</label>
            <DateRangePicker
              value={filters.dateRange}
              onChange={(v) => set('dateRange', v)}
            />
          </section>

          <div className={styles.divider} />

          {/* Active-only toggle */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Quick Filter</label>
            <div className={styles.toggleRow}>
              <Toggle
                label="Show active employees only"
                checked={filters.activeOnly}
                onChange={(v) => set('activeOnly', v)}
              />
            </div>
          </section>

        </div>

        {/* ── Footer ── */}
        <div className={styles.footer}>
          {/* X close — visible on mobile only, hidden on tablet/desktop */}
          <button className={`${styles.closeIconBtn} ${styles.mobileOnly}`} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
          <button className={styles.resetBtn} onClick={handleReset}>
            <RotateCcw size={14} />
            Reset
          </button>
          <div className={styles.footerRight}>
            <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button className={styles.applyBtn} onClick={handleApply}>
              Apply
              {activeCount > 0 && (
                <span className={styles.applyBadge}>{activeCount}</span>
              )}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
