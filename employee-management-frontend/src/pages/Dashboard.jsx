import { Users, UserCheck, UserX, Building2 } from 'lucide-react';
import SummaryCard    from '../components/dashboard/SummaryCard';
import DeptBarChart   from '../components/dashboard/DeptBarChart';
import StatusPieChart from '../components/dashboard/StatusPieChart';
import EmployeeTable  from '../components/dashboard/EmployeeTable';
import QuickActions   from '../components/dashboard/QuickActions';
import { SUMMARY }   from '../data/employeeData';
import styles         from './Dashboard.module.css';

const CARDS = [
  {
    icon:  Users,
    label: 'Total Employees',
    value: SUMMARY.total,
    color: '#4f46e5',
    trend: { up: true, label: '+4 this month' },
  },
  {
    icon:  UserCheck,
    label: 'Active Employees',
    value: SUMMARY.active,
    color: '#10b981',
    trend: { up: true, label: '+2 this month' },
  },
  {
    icon:  UserX,
    label: 'Inactive Employees',
    value: SUMMARY.inactive,
    color: '#ef4444',
    trend: { up: false, label: '+1 this month' },
  },
  {
    icon:  Building2,
    label: 'Total Departments',
    value: SUMMARY.departments,
    color: '#f59e0b',
  },
];

export default function Dashboard({ onNavigate }) {
  return (
    <div className={styles.page}>
      {/* Summary cards */}
      <section className={styles.cardGrid}>
        {CARDS.map((card) => (
          <SummaryCard key={card.label} {...card} />
        ))}
      </section>

      {/* Charts + Quick actions */}
      <section className={styles.midRow}>
        <div className={styles.chartCol}>
          <DeptBarChart />
        </div>
        <div className={styles.chartCol}>
          <StatusPieChart />
        </div>
        <div className={styles.actionsCol}>
          <QuickActions onNavigate={onNavigate} />
        </div>
      </section>

      {/* Employee table */}
      <section className={styles.tableSection}>
        <EmployeeTable />
      </section>
    </div>
  );
}
