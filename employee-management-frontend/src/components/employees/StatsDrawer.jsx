import { X, Users, UserCheck, UserX, Clock, TrendingUp } from 'lucide-react';
import styles from './StatsDrawer.module.css';

function buildStats(employees) {
  const total     = employees.length;
  const active    = employees.filter((e) => e.status === 'Active').length;
  const inactive  = employees.filter((e) => e.status === 'Inactive').length;
  const onLeave   = employees.filter((e) => e.status === 'On Leave').length;
  const activePct = total > 0 ? ((active / total) * 100).toFixed(1) : '0.0';
  return { total, active, inactive, onLeave, activePct };
}

const STATS_CONFIG = [
  { key: 'total',     icon: Users,      label: 'Total Employees',    color: '#4f46e5' },
  { key: 'active',    icon: UserCheck,  label: 'Active Employees',   color: '#10b981' },
  { key: 'inactive',  icon: UserX,      label: 'Inactive Employees', color: '#ef4444' },
  { key: 'onLeave',   icon: Clock,      label: 'Employees on Leave', color: '#f59e0b' },
  { key: 'activePct', icon: TrendingUp, label: 'Active Percentage',  color: '#0891b2' },
];

export default function StatsDrawer({ open, employees, onClose }) {
  if (!open) return null;

  const data = buildStats(employees);

  return (
    <div className={styles.bar} role="region" aria-label="Employee statistics">
      {/* Stats items */}
      <div className={styles.items}>
        {STATS_CONFIG.map(({ key, icon: Icon, label, color }, idx) => (
          <div key={key} className={styles.item}>
            {/* vertical divider before every item except the first */}
            {idx > 0 && <span className={styles.divider} />}

            <div className={styles.iconWrap} style={{ '--stat-color': color }}>
              <Icon size={18} />
            </div>

            <div className={styles.text}>
              <span className={styles.value} style={{ color }}>
                {key === 'activePct' ? `${data[key]}%` : data[key]}
              </span>
              <span className={styles.label}>{label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Close button */}
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close statistics"
      >
        <X size={15} />
      </button>
    </div>
  );
}
