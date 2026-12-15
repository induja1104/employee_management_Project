import { X, SlidersHorizontal, RotateCcw } from 'lucide-react';
import MultiSelect     from '../ui/MultiSelect';
import DateRangePicker from '../ui/DateRangePicker';
import Toggle          from '../ui/Toggle';
import {
  DEPARTMENTS,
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
  if (f.search)                           n++;
  if (f.department)                       n++;
  if (f.skills.length)                    n++;
  if (f.employmentType)                   n++;
  if (f.statuses.length)                  n++;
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

          {/* Search */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Search</label>
            <div className={styles.searchWrap}>
              <input
                className={styles.searchInput}
                type="text"
                placeholder="Name, Employee ID, or email…"
                value={filters.search}
                onChange={(e) => set('search', e.target.value)}
              />
            </div>
          </section>

          <div className={styles.divider} />

          {/* Department */}
          <section className={styles.section}>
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
          </section>

          <div className={styles.divider} />

          {/* Skills */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Skills</label>
            <MultiSelect
              options={ALL_SKILLS}
              value={filters.skills}
              onChange={(v) => set('skills', v)}
              placeholder="Select one or more skills…"
            />
          </section>

          <div className={styles.divider} />

          {/* Employment type — radio */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Employment Type</label>
            <div className={styles.chipGroup}>
              {['', ...EMPLOYMENT_TYPES].map((t) => (
                <label
                  key={t === '' ? 'all' : t}
                  className={`${styles.chip} ${filters.employmentType === t ? styles.chipActive : ''}`}
                >
                  <input
                    type="radio"
                    name="drawer-empType"
                    value={t}
                    checked={filters.employmentType === t}
                    onChange={() => set('employmentType', t)}
                    className={styles.hiddenInput}
                  />
                  {t === '' ? 'All Types' : t}
                </label>
              ))}
            </div>
          </section>

          <div className={styles.divider} />

          {/* Status — radio buttons (single selection) */}
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Employee Status</label>
            <div className={styles.statusRadioGroup}>

              {/* "All Statuses" clears the filter */}
              <label
                className={`${styles.statusRadio} ${filters.statuses.length === 0 ? styles.statusRadioActive : ''}`}
              >
                <input
                  type="radio"
                  name="drawer-status"
                  value=""
                  checked={filters.statuses.length === 0}
                  onChange={() => set('statuses', [])}
                  className={styles.hiddenInput}
                />
                <span className={styles.statusRadioDot} />
                All Statuses
              </label>

              {STATUSES.map((s) => {
                const checked = filters.statuses.length === 1 && filters.statuses[0] === s;
                return (
                  <label
                    key={s}
                    className={`
                      ${styles.statusRadio}
                      ${styles[`statusColor${s.replace(' ', '')}`]}
                      ${checked ? styles.statusRadioActive : ''}
                    `.trim()}
                  >
                    <input
                      type="radio"
                      name="drawer-status"
                      value={s}
                      checked={checked}
                      onChange={() => set('statuses', [s])}
                      className={styles.hiddenInput}
                    />
                    <span className={styles.statusRadioDot} />
                    {s}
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
          <button className={styles.resetBtn} onClick={handleReset}>
            <RotateCcw size={14} />
            Reset
          </button>
          <div className={styles.footerRight}>
            <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button className={styles.applyBtn} onClick={handleApply}>
              Apply Filters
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
