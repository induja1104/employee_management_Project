import { X, Building2, User, MapPin, Calendar, Hash, Users } from 'lucide-react';
import styles from './DeptViewDrawer.module.css';

function StatusBadge({ status }) {
  return (
    <span className={`${styles.badge} ${status === 'Active' ? styles.badgeActive : styles.badgeInactive}`}>
      <span className={styles.dot} />{status}
    </span>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className={styles.infoRow}>
      <div className={styles.infoIcon}><Icon size={14} /></div>
      <div>
        <div className={styles.infoLabel}>{label}</div>
        <div className={styles.infoValue}>{value || '—'}</div>
      </div>
    </div>
  );
}

export default function DeptViewDrawer({ department, managerName, employees, onClose, onEdit }) {
  if (!department) return null;

  const deptEmployees = employees.filter((e) => e.department === department.name);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Department details"
      >
        {/* ── Fixed header ── */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><Building2 size={16} /></div>
            <div>
              <h2 className={styles.title}>Department Details</h2>
              <p className={styles.subtitle}>{department.name}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className={styles.body}>

          {/* Hero */}
          <div className={styles.hero}>
            <div className={styles.heroIcon}><Building2 size={24} /></div>
            <div>
              <div className={styles.heroName}>{department.name}</div>
              <div className={styles.heroBadgeRow}>
                <StatusBadge status={department.status} />
                <span className={styles.heroId}>{department.id}</span>
              </div>
            </div>
          </div>

          {department.description && (
            <p className={styles.description}>{department.description}</p>
          )}

          <div className={styles.divider} />

          {/* Details */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Department Details</div>
            <InfoRow icon={Hash}     label="Department ID"      value={department.id} />
            <InfoRow icon={User}     label="Department Manager" value={managerName || '—'} />
            <InfoRow icon={MapPin}   label="Location"           value={department.location} />
            <InfoRow icon={Calendar} label="Created Date"       value={
              department.createdDate
                ? new Date(department.createdDate).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })
                : '—'
            } />
            <InfoRow icon={Users} label="Total Employees" value={deptEmployees.length} />
          </div>

          <div className={styles.divider} />

          {/* Employees table */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              Employees in this Department
              <span className={styles.empCount}>{deptEmployees.length}</span>
            </div>

            {deptEmployees.length === 0 ? (
              <div className={styles.noEmp}>No employees assigned to this department.</div>
            ) : (
              <div className={styles.empTableWrap}>
                <table className={styles.empTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Designation</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deptEmployees.map((emp) => (
                      <tr key={emp.id}>
                        <td><span className={styles.empId}>{emp.id}</span></td>
                        <td>
                          <div className={styles.empNameCell}>
                            <div className={styles.empAvatar}>
                              {emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                              <div className={styles.empName}>{emp.name}</div>
                              <div className={styles.empEmail}>{emp.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className={styles.empDesig}>{emp.designation}</td>
                        <td>
                          <span className={`${styles.empStatus} ${
                            emp.status === 'Active'   ? styles.empActive   :
                            emp.status === 'Inactive' ? styles.empInactive :
                                                        styles.empLeave
                          }`}>
                            {emp.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ── Fixed footer ── */}
        <div className={styles.footer}>
          <button
            className={styles.cancelBtn}
            onClick={onClose}
          >
            Close
          </button>
          <button
            className={styles.editBtn}
            onClick={() => { onClose(); onEdit(department); }}
          >
            Edit Department
          </button>
        </div>
      </div>
    </div>
  );
}
