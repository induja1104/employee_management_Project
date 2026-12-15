import styles from './SummaryCard.module.css';

export default function SummaryCard({ icon: Icon, label, value, color, trend }) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <div className={styles.iconWrap} style={{ '--card-color': color }}>
          <Icon size={22} />
        </div>
        {trend && (
          <span className={`${styles.trend} ${trend.up ? styles.trendUp : styles.trendDown}`}>
            {trend.up ? '↑' : '↓'} {trend.label}
          </span>
        )}
      </div>
      <div className={styles.value}>{value.toLocaleString()}</div>
      <div className={styles.label}>{label}</div>
    </div>
  );
}
