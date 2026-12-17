import { X, Mail, Phone, MapPin, Briefcase, Calendar, Building2, Tag } from 'lucide-react';
import styles from './ViewDrawer.module.css';

function StatusBadge({ status }) {
  const cls = status === 'Active'
    ? styles.badgeActive
    : status === 'Inactive'
    ? styles.badgeInactive
    : styles.badgeLeave;
  return <span className={`${styles.badge} ${cls}`}><span className={styles.dot} />{status}</span>;
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className={styles.infoRow}>
      <div className={styles.infoIcon}><Icon size={15} /></div>
      <div>
        <div className={styles.infoLabel}>{label}</div>
        <div className={styles.infoValue}>{value || '—'}</div>
      </div>
    </div>
  );
}

function InfoCell({ icon: Icon, label, value }) {
  return (
    <div className={styles.infoCell}>
      <div className={styles.infoCellIcon}><Icon size={14} /></div>
      <div>
        <div className={styles.infoLabel}>{label}</div>
        <div className={styles.infoValue}>{value || '—'}</div>
      </div>
    </div>
  );
}

export default function ViewDrawer({ employee, onClose, onEdit }) {
  if (!employee) return null;

  const initials = employee.name.split(' ').map((n) => n[0]).join('').slice(0, 2);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside className={styles.drawer} onClick={(e) => e.stopPropagation()} aria-label="Employee details">
        {/* Header */}
        <div className={styles.drawerHeader}>
          <h2 className={styles.drawerTitle}>Employee Details</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className={styles.body}>
          {/* Profile hero */}
          <div className={styles.hero}>
            <div className={styles.avatar}>{initials}</div>
            <div>
              <div className={styles.empName}>{employee.name}</div>
              <div className={styles.empDesignation}>{employee.designation}</div>
              <div className={styles.heroBadges}>
                <StatusBadge status={employee.status} />
                <span className={styles.typeBadge}>{employee.employmentType}</span>
              </div>
            </div>
          </div>

          <div className={styles.divider} />

          {/* Info rows */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Contact Information</div>
            <div className={styles.infoGrid}>
              <InfoCell icon={Mail}   label="Email"    value={employee.email} />
              <InfoCell icon={Phone}  label="Phone"    value={employee.phone} />
              <InfoCell icon={MapPin} label="Location" value={employee.location} />
            </div>
          </div>

          <div className={styles.divider} />

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Employment Details</div>
            <div className={`${styles.infoGrid} ${styles.infoGridEmployment}`}>
              <InfoCell icon={Tag}       label="Employee ID"     value={employee.id} />
              <InfoCell icon={Building2} label="Department"      value={employee.department} />
              <InfoCell icon={Briefcase} label="Employment Type" value={employee.employmentType} />
              <InfoCell icon={Calendar}  label="Joining Date"    value={
                new Date(employee.joiningDate).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })
              } />
            </div>
          </div>

          {employee.skills?.length > 0 && (
            <>
              <div className={styles.divider} />
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Skills</div>
                <div className={styles.skillList}>
                  {employee.skills.map((s) => (
                    <span key={s} className={styles.skill}>{s}</span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          {/* X close — visible on mobile only */}
          <button className={styles.footerCloseBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
          <button className={styles.editBtn} onClick={() => { onClose(); onEdit(employee); }}>
            Edit Employee
          </button>
        </div>
      </aside>
    </div>
  );
}
