import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Check } from 'lucide-react';
import styles from './MultiSelect.module.css';

export default function MultiSelect({ options, value = [], onChange, placeholder = 'Select…' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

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
          {options.map((opt) => {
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
          })}
        </div>
      )}
    </div>
  );
}
