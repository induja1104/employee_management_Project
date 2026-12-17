import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Check, Search, Plus } from 'lucide-react';
import styles from './MultiSelect.module.css';

/**
 * MultiSelect with:
 *  - search/filter of existing options
 *  - "Add [term]" option when search term is not in the list
 *  - custom skills are stored alongside predefined ones
 *  - all views (mobile / tablet / desktop)
 */
export default function MultiSelect({
  options,
  value = [],
  onChange,
  placeholder = 'Select…',
}) {
  const [open,   setOpen]   = useState(false);
  const [search, setSearch] = useState('');
  const ref       = useRef(null);
  const searchRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Auto-focus search input when dropdown opens; clear when it closes
  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 20);
    } else {
      setSearch('');
    }
  }, [open]);

  // All available options = predefined + any custom ones already selected
  const allOptions = [
    ...options,
    ...value.filter((v) => !options.includes(v)),
  ];

  // Filter by search term
  const filtered = search
    ? allOptions.filter((o) => o.toLowerCase().includes(search.toLowerCase()))
    : allOptions;

  // Show "Add [term]" only when the search term is non-empty and not already
  // an exact match (case-insensitive) in allOptions
  const trimmed = search.trim();
  const canAdd =
    trimmed.length > 0 &&
    !allOptions.some((o) => o.toLowerCase() === trimmed.toLowerCase());

  function toggle(opt) {
    if (value.includes(opt)) onChange(value.filter((v) => v !== opt));
    else onChange([...value, opt]);
  }

  function addCustom() {
    if (!trimmed) return;
    // Capitalise first letter for consistency
    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    if (!value.includes(formatted)) onChange([...value, formatted]);
    setSearch('');
    // keep dropdown open so user can keep selecting
  }

  function remove(opt, e) {
    e.stopPropagation();
    onChange(value.filter((v) => v !== opt));
  }

  return (
    <div className={styles.wrap} ref={ref}>
      {/* Trigger / selected tags */}
      <div
        className={`${styles.control} ${open ? styles.open : ''}`}
        onClick={() => setOpen((o) => !o)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') setOpen((o) => !o); }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <div className={styles.tags}>
          {value.length === 0 ? (
            <span className={styles.placeholder}>{placeholder}</span>
          ) : (
            value.map((v) => (
              <span key={v} className={styles.tag}>
                {v}
                <button
                  className={styles.tagRemove}
                  onClick={(e) => remove(v, e)}
                  tabIndex={-1}
                  aria-label={`Remove ${v}`}
                >
                  <X size={10} />
                </button>
              </span>
            ))
          )}
        </div>
        <ChevronDown
          size={14}
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
        />
      </div>

      {/* Dropdown */}
      {open && (
        <div className={styles.dropdown} role="listbox" aria-multiselectable="true">

          {/* Search input */}
          <div className={styles.searchBox}>
            <Search size={13} className={styles.searchBoxIcon} />
            <input
              ref={searchRef}
              className={styles.searchBoxInput}
              type="text"
              placeholder="Search or add skill…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') { setOpen(false); return; }
                // Press Enter to add custom skill when "Add" option is visible
                if (e.key === 'Enter' && canAdd) { e.preventDefault(); addCustom(); }
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* "Add [term]" option */}
          {canAdd && (
            <div
              className={`${styles.option} ${styles.addOption}`}
              onClick={addCustom}
              role="option"
              aria-selected={false}
            >
              <span className={styles.addIcon}><Plus size={12} strokeWidth={2.5} /></span>
              Add &ldquo;{trimmed}&rdquo;
            </div>
          )}

          {/* Existing / filtered options */}
          {filtered.length === 0 && !canAdd ? (
            <div className={styles.noResults}>No matching skills</div>
          ) : (
            filtered.map((opt) => {
              const selected = value.includes(opt);
              return (
                <div
                  key={opt}
                  className={`${styles.option} ${selected ? styles.optionSelected : ''}`}
                  onClick={() => toggle(opt)}
                  role="option"
                  aria-selected={selected}
                >
                  <span className={`${styles.checkbox} ${selected ? styles.checkboxChecked : ''}`}>
                    {selected && <Check size={10} strokeWidth={3} />}
                  </span>
                  {opt}
                  {/* Mark custom skills with a subtle label */}
                  {!options.includes(opt) && (
                    <span className={styles.customBadge}>custom</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
