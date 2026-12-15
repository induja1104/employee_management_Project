import styles from './Toggle.module.css';

export default function Toggle({ checked, onChange, label }) {
  return (
    <label className={styles.wrap}>
      <span className={styles.label}>{label}</span>
      <div
        className={`${styles.track} ${checked ? styles.on : ''}`}
        onClick={() => onChange(!checked)}
        role="switch"
        aria-checked={checked}
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onChange(!checked)}
      >
        <span className={`${styles.thumb} ${checked ? styles.thumbOn : ''}`} />
      </div>
    </label>
  );
}
