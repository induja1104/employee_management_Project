import { useMemo } from 'react';
import { X, Building2, MapPin, Calendar, Hash, Users } from 'lucide-react';
import { AgGridReact } from 'ag-grid-react';
import styles from './DeptViewDrawer.module.css';

/* ── Shared sub-components ──────────────────────────────────────────────── */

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

/* ── AG Grid cell renderers for the employees mini-table ────────────────── */

function EmpIdCell({ value }) {
  return <span className={styles.empId}>{value}</span>;
}

function EmpNameCell({ data }) {
  if (!data) return null;
  return (
    <div className={styles.empNameCell}>
      <div className={styles.empAvatar}>
        {data.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
      </div>
      <div>
        <div className={styles.empName}>{data.name}</div>
        <div className={styles.empEmail}>{data.email}</div>
      </div>
    </div>
  );
}

function EmpStatusCell({ value }) {
  const cls =
    value === 'Active'   ? styles.empActive   :
    value === 'Inactive' ? styles.empInactive :
                           styles.empLeave;
  return <span className={`${styles.empStatus} ${cls}`}>{value}</span>;
}

/* ── Main component ─────────────────────────────────────────────────────── */

export default function DeptViewDrawer({ department, employees, onClose, onEdit, loading = false }) {
  if (!department) return null;

  const deptEmployees = employees.filter((e) => e.department === department.name);

  const columnDefs = useMemo(() => [
    {
      field: 'id',
      headerName: 'ID',
      cellRenderer: EmpIdCell,
      width: 90,
    },
    {
      headerName: 'Name',
      cellRenderer: EmpNameCell,
      flex: 1,
      minWidth: 180,
      sortable: false,
    },
    {
      field: 'designation',
      headerName: 'Designation',
      flex: 1,
      minWidth: 140,
    },
    {
      field: 'status',
      headerName: 'Status',
      cellRenderer: EmpStatusCell,
      width: 110,
    },
  ], []);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside className={styles.drawer} onClick={(e) => e.stopPropagation()} aria-label="Department details">

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><Building2 size={16} /></div>
            <div>
              <h2 className={styles.title}>Department Details</h2>
              <p className={styles.subtitle}>
                {loading ? 'Refreshing latest details…' : department.name}
              </p>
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
              <InfoRow icon={Users}    label="Total Employees" value={deptEmployees.length} />
            </div>
          </div>

          <div className={styles.divider} />

          {/* Employees mini AG Grid */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              Employees in this Department
              <span className={styles.empCount}>{deptEmployees.length}</span>
            </div>

            {deptEmployees.length === 0 ? (
              <div className={styles.noEmp}>No employees assigned to this department.</div>
            ) : (
              <div className={`ag-theme-quartz ${styles.empGridWrapper}`}>
                <AgGridReact
                  rowData={deptEmployees}
                  columnDefs={columnDefs}
                  rowHeight={52}
                  headerHeight={40}
                  suppressMovableColumns
                  suppressCellFocus
                  domLayout="autoHeight"
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button className={styles.footerCloseBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
          <button className={styles.editBtn} onClick={() => { onClose(); onEdit(department); }}>
            Edit Department
          </button>
        </div>
      </aside>
    </div>
  );
}
