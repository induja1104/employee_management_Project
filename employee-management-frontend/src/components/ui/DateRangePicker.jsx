import { Calendar } from 'lucide-react';
import styles from './DateRangePicker.module.css';

export default function DateRangePicker({ value, onChange }) {
  const { from, to } = value;

  return (
    <div className={styles.wrap}>
      <div className={styles.field}>
        <Calendar size={14} className={styles.icon} />
        <input
          type="date"
          className={styles.input}
          value={from}
          max={to || undefined}
          onChange={(e) => onChange({ from: e.target.value, to })}
          aria-label="From date"
        />
      </div>
      <span className={styles.sep}>to</span>
      <div className={styles.field}>
        <Calendar size={14} className={styles.icon} />
        <input
          type="date"
          className={styles.input}
          value={to}
          min={from || undefined}
          onChange={(e) => onChange({ from, to: e.target.value })}
          aria-label="To date"
        />
      </div>
    </div>
  );
}
