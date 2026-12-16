import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Check, Search } from 'lucide-react';
import styles from './MultiSelect.module.css';

export default function MultiSelect({ options, value = [], onChange, placeholder = 'Select…' }) {
  const [open, setOpen]     = useState(false);
  const [search, setSearch] = useState('');
  const ref                 = useRef(null);
  const searchRef           = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Auto-focus search when dropdown opens; clear when it closes
  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 20);
    } else {
      setSearch('');
    }
  }, [open]);

  const filtered = search
    ? options.filter((o) => o.toLowerCase().includes(search.toLowerCase()))
    : options;

  function toggle(opt) {
    if (value.includes(opt)) onChange(value.filter((v) => v !== opt));
    else onChange([...value, opt]);
  }

  function remove(opt, e) {
    e.stopPropagation();
    onChange(value.filter((v) => v !== opt));
  }

  return (
    <div className={styles.wrap} ref={ref}>
      <div
        className={`${styles.control} ${open ? styles.open : ''}`}
        onClick={() => setOpen((o) => !o)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setOpen((o) => !o)}
      >
        <div className={styles.tags}>
          {value.length === 0 ? (
            <span className={styles.placeholder}>{placeholder}</span>
          ) : (
            value.map((v) => (
              <span key={v} className={styles.tag}>
                {v}
                <button className={styles.tagRemove} onClick={(e) => remove(v, e)} tabIndex={-1}>
                  <X size={10} />
                </button>
              </span>
            ))
          )}
        </div>
        <ChevronDown size={14} className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`} />
      </div>

      {open && (
        <div className={styles.dropdown}>
          {/* Search box */}
          <div className={styles.searchBox}>
            <Search size={13} className={styles.searchBoxIcon} />
            <input
              ref={searchRef}
              className={styles.searchBoxInput}
              type="text"
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Options */}
          {filtered.length === 0 ? (
            <div className={styles.noResults}>No results</div>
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
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
