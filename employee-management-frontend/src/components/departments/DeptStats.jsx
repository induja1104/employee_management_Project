import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import styles from './DeptStats.module.css';

const COLORS = ['#4f46e5','#7c3aed','#2563eb','#0891b2','#059669','#d97706','#dc2626','#0d9488','#9333ea','#c026d3'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tip}>
      <p className={styles.tipLabel}>{label}</p>
      <p className={styles.tipVal}>{payload[0].value} employees</p>
    </div>
  );
};

export default function DeptStats({ departments, employees }) {
  const data = departments
    .map((d) => ({
      name:  d.name,
      count: employees.filter((e) => e.department === d.name).length,
    }))
    .sort((a, b) => b.count - a.count);

  const maxCount = data[0]?.count || 1;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Department Statistics</h3>
          <p className={styles.subtitle}>Employee distribution across departments (sorted by headcount)</p>
        </div>
      </div>

      <div className={styles.body}>
        {/* Horizontal bar chart */}
        <div className={styles.chartWrap}>
          <ResponsiveContainer width="100%" height={Math.max(240, data.length * 44)}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 60, left: 8, bottom: 4 }}
              barSize={22}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 12, fill: '#9ca3af' }}
                axisLine={false} tickLine={false}
                allowDecimals={false}
              />
              <YAxis
                type="category" dataKey="name" width={120}
                tick={{ fontSize: 13, fill: '#374151', fontWeight: 500 }}
                axisLine={false} tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,70,229,0.06)' }} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {data.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
                <LabelList
                  dataKey="count"
                  position="right"
                  style={{ fontSize: 12, fontWeight: 700, fill: '#374151' }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Summary list */}
        <div className={styles.list}>
          {data.map((d, idx) => (
            <div key={d.name} className={styles.listRow}>
              <div className={styles.listLeft}>
                <span className={styles.rank}>{idx + 1}</span>
                <span className={styles.listDot} style={{ background: COLORS[idx % COLORS.length] }} />
                <span className={styles.listName}>{d.name}</span>
              </div>
              <div className={styles.listRight}>
                <div className={styles.listTrack}>
                  <div
                    className={styles.listFill}
                    style={{ width: `${(d.count / maxCount) * 100}%`, background: COLORS[idx % COLORS.length] }}
                  />
                </div>
                <span className={styles.listCount}>{d.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
