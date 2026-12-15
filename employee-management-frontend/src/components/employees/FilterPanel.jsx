import { Search, RotateCcw, SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import MultiSelect    from '../ui/MultiSelect';
import DateRangePicker from '../ui/DateRangePicker';
import Toggle         from '../ui/Toggle';
import { DEPARTMENTS, EMPLOYMENT_TYPES, ALL_SKILLS, STATUSES } from '../../data/employeeData';
import styles from './FilterPanel.module.css';

const FILTER_DEPARTMENTS = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales'];

export default function FilterPanel({ filters, onChange, onApply, onReset }) {
  const [expanded, setExpanded] = useState(true);

  function set(key, val) { onChange({ ...filters, [key]: val }); }

  return (
    <div className={styles.panel}>
      {/* Panel header */}
      <div className={styles.panelHeader}>
        <div className={styles.panelTitle}>
          <SlidersHorizontal size={16} />
          <span>Filters</span>
          {countActive(filters) > 0 && (
            <span className={styles.activeCount}>{countActive(filters)}</span>
          )}
        </div>
        <button
          className={styles.collapseBtn}
          onClick={() => setExpanded((x) => !x)}
          aria-label={expanded ? 'Collapse filters' : 'Expand filters'}
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {expanded && (
        <div className={styles.body}>
          {/* Row 1: Search + Department + Active toggle */}
          <div className={styles.row}>
            {/* Search */}
            <div className={styles.filterItem} style={{ flex: 2, minWidth: 220 }}>
              <label className={styles.filterLabel}>Search</label>
              <div className={styles.searchWrap}>
                <Search size={14} className={styles.searchIcon} />
                <input
                  className={styles.searchInput}
                  type="text"
                  placeholder="Name, ID, or email…"
                  value={filters.search}
                  onChange={(e) => set('search', e.target.value)}
                />
              </div>
            </div>

            {/* Department single-select */}
            <div className={styles.filterItem} style={{ flex: 1, minWidth: 160 }}>
              <label className={styles.filterLabel}>Department</label>
              <select
                className={styles.select}
                value={filters.department}
                onChange={(e) => set('department', e.target.value)}
              >
                <option value="">All Departments</option>
                {FILTER_DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Active-only toggle */}
            <div className={styles.filterItem} style={{ minWidth: 170 }}>
              <label className={styles.filterLabel}>Quick Filter</label>
              <Toggle
                label="Show active only"
                checked={filters.activeOnly}
                onChange={(v) => set('activeOnly', v)}
              />
            </div>
          </div>

          {/* Row 2: Skills multi-select + Date range */}
          <div className={styles.row}>
            {/* Skills multi-select */}
            <div className={styles.filterItem} style={{ flex: 1, minWidth: 200 }}>
              <label className={styles.filterLabel}>Skills</label>
              <MultiSelect
                options={ALL_SKILLS}
                value={filters.skills}
                onChange={(v) => set('skills', v)}
                placeholder="Select skills…"
              />
            </div>

            {/* Date range */}
            <div className={styles.filterItem} style={{ flex: 1.2, minWidth: 260 }}>
              <label className={styles.filterLabel}>Joining Date Range</label>
              <DateRangePicker
                value={filters.dateRange}
                onChange={(v) => set('dateRange', v)}
              />
            </div>
          </div>

          {/* Row 3: Employment type (radio) + Status (checkboxes) */}
          <div className={styles.row}>
            {/* Employment type — radio */}
            <div className={styles.filterItem} style={{ flex: 1 }}>
              <label className={styles.filterLabel}>Employment Type</label>
              <div className={styles.radioGroup}>
                <label className={`${styles.radioChip} ${filters.employmentType === '' ? styles.radioChipActive : ''}`}>
                  <input
                    type="radio"
                    name="empType"
                    value=""
                    checked={filters.employmentType === ''}
                    onChange={() => set('employmentType', '')}
                    className={styles.hiddenInput}
                  />
                  All
                </label>
                {EMPLOYMENT_TYPES.map((t) => (
                  <label
                    key={t}
                    className={`${styles.radioChip} ${filters.employmentType === t ? styles.radioChipActive : ''}`}
                  >
                    <input
                      type="radio"
                      name="empType"
                      value={t}
                      checked={filters.employmentType === t}
                      onChange={() => set('employmentType', t)}
                      className={styles.hiddenInput}
                    />
                    {t}
                  </label>
                ))}
              </div>
            </div>

            {/* Status — checkboxes */}
            <div className={styles.filterItem} style={{ flex: 1 }}>
              <label className={styles.filterLabel}>Employee Status</label>
              <div className={styles.checkboxGroup}>
                {STATUSES.map((s) => {
                  const checked = filters.statuses.includes(s);
                  return (
                    <label key={s} className={`${styles.checkChip} ${checked ? styles.checkChipActive : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const next = checked
                            ? filters.statuses.filter((x) => x !== s)
                            : [...filters.statuses, s];
                          set('statuses', next);
                        }}
                        className={styles.hiddenInput}
                      />
                      <span className={`${styles.checkBox} ${checked ? styles.checkBoxChecked : ''}`}>
                        {checked && <span className={styles.checkMark}>✓</span>}
                      </span>
                      <span className={getStatusColor(s)}>{s}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className={styles.actionRow}>
            <button className={styles.resetBtn} onClick={onReset}>
              <RotateCcw size={14} />
              Reset Filters
            </button>
            <button className={styles.applyBtn} onClick={onApply}>
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function getStatusColor(status) {
  if (status === 'Active')   return styles.colorActive;
  if (status === 'Inactive') return styles.colorInactive;
  return styles.colorLeave;
}

function countActive(filters) {
  let n = 0;
  if (filters.search)              n++;
  if (filters.department)          n++;
  if (filters.skills.length)       n++;
  if (filters.employmentType)      n++;
  if (filters.statuses.length)     n++;
  if (filters.dateRange.from || filters.dateRange.to) n++;
  if (filters.activeOnly)          n++;
  return n;
}
