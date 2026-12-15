import { UserPlus, Users, Building2 } from 'lucide-react';
import styles from './QuickActions.module.css';

const ACTIONS = [
  {
    icon:        UserPlus,
    label:       'Add Employee',
    description: 'Onboard a new team member',
    color:       '#4f46e5',
    variant:     'primary',
    page:        'employees',
    action:      'add',
  },
  {
    icon:        Users,
    label:       'View All Employees',
    description: 'Browse the full employee list',
    color:       '#0891b2',
    variant:     'secondary',
    page:        'employees',
    action:      null,
  },
  {
    icon:        Building2,
    label:       'Manage Departments',
    description: 'Create or edit departments',
    color:       '#059669',
    variant:     'secondary',
    page:        'departments',
    action:      null,
  },
];

export default function QuickActions({ onNavigate }) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Quick Actions</h3>
        <p className={styles.subtitle}>Common tasks at a glance</p>
      </div>
      <div className={styles.actions}>
        {ACTIONS.map(({ icon: Icon, label, description, color, variant, page, action }) => (
          <button
            key={label}
            className={`${styles.action} ${styles[variant]}`}
            onClick={() => onNavigate(page, action)}
          >
            <div className={styles.actionIcon} style={{ '--action-color': color }}>
              <Icon size={18} />
            </div>
            <div className={styles.actionText}>
              <span className={styles.actionLabel}>{label}</span>
              <span className={styles.actionDesc}>{description}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
