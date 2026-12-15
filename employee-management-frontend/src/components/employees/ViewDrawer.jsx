import { X, Mail, Phone, MapPin, Briefcase, Calendar, Building2, Tag } from 'lucide-react';
import styles from './ViewDrawer.module.css';

function StatusBadge({ status }) {
  const cls =
    status === 'Active'   ? styles.badgeActive   :
    status === 'Inactive' ? styles.badgeInactive  :
                            styles.badgeLeave;
  return (
    <span className={`${styles.badge} ${cls}`}>
      <span className={styles.dot} />{status}
    </span>
  );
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

export default function ViewDrawer({ employee, onClose, onEdit }) {
  if (!employee) return null;

  const initials = employee.name.split(' ').map((n) => n[0]).join('').slice(0, 2);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Employee details"
      >
        {/* ── Fixed header ── */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><Tag size={16} /></div>
            <div>
              <h2 className={styles.title}>Employee Details</h2>
              <p className={styles.subtitle}>{employee.name}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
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

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Contact Information</div>
            <InfoRow icon={Mail}   label="Email"    value={employee.email} />
            <InfoRow icon={Phone}  label="Phone"    value={employee.phone} />
            <InfoRow icon={MapPin} label="Location" value={employee.location} />
          </div>

          <div className={styles.divider} />

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Employment Details</div>
            <InfoRow icon={Tag}       label="Employee ID"     value={employee.id} />
            <InfoRow icon={Building2} label="Department"      value={employee.department} />
            <InfoRow icon={Briefcase} label="Employment Type" value={employee.employmentType} />
            <InfoRow icon={Calendar}  label="Joining Date"    value={
              new Date(employee.joiningDate).toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric',
              })
            } />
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

        {/* ── Fixed footer ── */}
        <div className={styles.footer}>
          <button
            className={styles.editBtn}
            onClick={() => { onClose(); onEdit(employee); }}
          >
            Edit Employee
          </button>
        </div>
      </div>
    </div>
  );
}
