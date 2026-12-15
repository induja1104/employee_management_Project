import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { STATUS_CHART_DATA, SUMMARY } from '../../data/employeeData';
import styles from './ChartCard.module.css';

const COLORS = { Active: '#10b981', Inactive: '#ef4444' };

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  const pct = ((value / SUMMARY.total) * 100).toFixed(1);
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{name}</p>
      <p className={styles.tooltipValue}>{value} employees ({pct}%)</p>
    </div>
  );
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function StatusPieChart() {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Employment Status</h3>
          <p className={styles.subtitle}>Active vs Inactive headcount</p>
        </div>
      </div>

      <div className={styles.chartArea}>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={STATUS_CHART_DATA}
              cx="50%"
              cy="45%"
              outerRadius={95}
              innerRadius={50}
              dataKey="value"
              labelLine={false}
              label={renderCustomLabel}
            >
              {STATUS_CHART_DATA.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={9}
              formatter={(value) => (
                <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Stat row */}
      <div className={styles.statRow}>
        {STATUS_CHART_DATA.map((s) => (
          <div key={s.name} className={styles.statItem}>
            <span className={styles.statDot} style={{ background: COLORS[s.name] }} />
            <div>
              <div className={styles.statNum}>{s.value}</div>
              <div className={styles.statName}>{s.name}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
