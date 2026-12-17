import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';
import styles from './SearchSelect.module.css';

/**
 * Single-select dropdown with a search text box.
 *
 * options:           string[] | { value, label }[]
 * value:             string   — selected value
 * onChange:          (value) => void
 * placeholder:       string   — shown when nothing selected
 * searchPlaceholder: string   — placeholder inside the search box
 * disabled:          boolean
 * error:             boolean  — red border
 */
export default function SearchSelect({
  options = [],
  value = '',
  onChange,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  disabled = false,
  error = false,
  icon = null,
}) {
  const [open, setOpen]       = useState(false);
  const [query, setQuery]     = useState('');
  const wrapRef               = useRef(null);
  const searchRef             = useRef(null);

  // Normalise options to { value, label }
  const normalised = options.map((o) =>
    typeof o === 'string' ? { value: o, label: o } : o
  );

  const selected = normalised.find((o) => o.value === value);

  const filtered = query
    ? normalised.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))
    : normalised;

  // Close on outside click
  useEffect(() => {
    function handle(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setQuery('');
      }
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  // Auto-focus search when opened
  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 30);
  }, [open]);

  function handleSelect(opt) {
    onChange(opt.value);
    setOpen(false);
    setQuery('');
  }

  function handleToggle() {
    if (disabled) return;
    setOpen((o) => !o);
    if (open) setQuery('');
  }

  return (
    <div className={styles.wrap} ref={wrapRef}>
      {/* Trigger */}
      <button
        type="button"
        className={`${styles.trigger} ${icon ? styles.triggerWithIcon : ''} ${open ? styles.triggerOpen : ''} ${error ? styles.triggerError : ''} ${disabled ? styles.triggerDisabled : ''}`}
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
      >
        {icon && <span className={styles.triggerIcon}>{icon}</span>}
        <span className={selected && selected.value !== '' ? styles.triggerValue : styles.triggerPlaceholder}>
          {selected && selected.value !== '' ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={14}
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
        />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className={styles.panel} role="listbox">
          {/* Search input */}
          <div className={styles.searchRow}>
            <Search size={13} className={styles.searchIcon} />
            <input
              ref={searchRef}
              className={styles.searchInput}
              type="text"
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* Options */}
          <div className={styles.list}>
            {filtered.length === 0 ? (
              <div className={styles.noResults}>No results</div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <div
                    key={opt.value}
                    className={`${styles.option} ${isSelected ? styles.optionSelected : ''}`}
                    onClick={() => handleSelect(opt)}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <span className={`${styles.check} ${isSelected ? styles.checkVisible : ''}`}>
                      {isSelected && <Check size={11} strokeWidth={3} />}
                    </span>
                    {opt.label}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
