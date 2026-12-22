import { X, Building2, MapPin, Calendar, Hash, FileText, Users } from 'lucide-react';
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

export default function DeptViewDrawer({ department, employees, employeesLoading, onClose, onEdit }) {
  if (!department) return null;

  const deptEmployees = employees ?? [];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside className={styles.drawer} onClick={(e) => e.stopPropagation()} aria-label="Department details">

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><Building2 size={16} /></div>
            <div>
              <h2 className={styles.title}>Department Details</h2>
              <p className={styles.subtitle}>{department.name}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {/* Body */}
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
            <div className={styles.infoGrid}>
              <InfoRow icon={Hash}     label="Department ID"   value={department.id} />
              <InfoRow icon={MapPin}   label="Location"        value={department.location} />
              <InfoRow icon={Calendar} label="Created Date"    value={
                department.createdDate
                  ? new Date(department.createdDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                  : '—'
              } />
              <InfoRow icon={Users}    label="Total Employees" value={department.employeeCount ?? deptEmployees.length} />
            </div>
          </div>

          <div className={styles.divider} />

          {/* Employees table */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              Employees in this Department
              <span className={styles.empCount}>{deptEmployees.length}</span>
            </div>

            {employeesLoading ? (
              <div className={styles.noEmp}>Loading employees…</div>
            ) : deptEmployees.length === 0 ? (
              <div className={styles.noEmp}>No employees assigned to this department.</div>
            ) : (
              <div className={styles.empTableWrap}>
                <table className={styles.empTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deptEmployees.map((emp) => {
                      const empId     = emp.employeeCode ?? emp.id;
                      const empName   = emp.name;
                      const empEmail  = emp.email;
                      const empStatus = emp.status?.name ?? emp.status ?? '';
                      return (
                        <tr key={empId}>
                          <td className={styles.empId}>{empId}</td>
                          <td>
                            <div className={styles.empNameCell}>
                              <div className={styles.empAvatar}>
                                {empName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                              </div>
                              <div>
                                <div className={styles.empName}>{empName}</div>
                                <div className={styles.empEmail}>{empEmail}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`${styles.empStatus} ${
                              empStatus === 'Active'   ? styles.empActive   :
                              empStatus === 'Inactive' ? styles.empInactive :
                                                         styles.empLeave
                            }`}>
                              {empStatus}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          {/* X close — visible on mobile only */}
          <button className={styles.footerCloseBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
          <button
            className={styles.editBtn}
            disabled={department.status === 'Inactive'}
            title={department.status === 'Inactive' ? 'Activate this department to edit it' : 'Edit department'}
            onClick={() => { onClose(); onEdit(department); }}
          >
            Edit Department
          </button>
        </div>
      </aside>
    </div>
  );
}
