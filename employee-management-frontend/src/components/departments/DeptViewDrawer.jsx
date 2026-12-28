import { useMemo } from 'react';
import { X, Building2, MapPin, Calendar, Hash, Users } from 'lucide-react';
import { AgGridReact } from 'ag-grid-react';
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

/* ── AG Grid cell renderers ── */

function EmpIdCell({ value }) {
  return <span className={styles.empId}>{value}</span>;
}

function EmpNameCell({ data }) {
  if (!data) return null;
  const initials = (data.name || '')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className={styles.empNameCell}>
      <div className={styles.empAvatar}>{initials}</div>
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
  return (
    <span className={`${styles.empStatus} ${cls}`}>
      <span className={styles.dot} />{value}
    </span>
  );
}

/* ── Main component ── */

export default function DeptViewDrawer({ department, employees, employeesLoading, onClose, onEdit }) {
  if (!department) return null;

  const deptEmployees = employees ?? [];

  const columnDefs = useMemo(() => [
    {
      field: 'employeeCode',
      headerName: 'ID',
      cellRenderer: EmpIdCell,
      width: 100,
      minWidth: 90,
      sortable: true,
      filter: false,
      resizable: false,
    },
    {
      field: 'name',
      headerName: 'Name',
      cellRenderer: EmpNameCell,
      flex: 1,
      minWidth: 160,
      sortable: true,
      filter: false,
      resizable: false,
    },
    {
      headerName: 'Status',
      valueGetter: ({ data }) => data?.status?.name ?? data?.status ?? '',
      cellRenderer: EmpStatusCell,
      width: 110,
      minWidth: 100,
      sortable: true,
      filter: false,
      resizable: false,
    },
  ], []);

  const defaultColDef = useMemo(() => ({
    cellStyle: { display: 'flex', alignItems: 'center' },
  }), []);

  /* Row height must accommodate the two-line name+email cell */
  const ROW_HEIGHT    = 48;
  const HEADER_HEIGHT = 36;
  /* Cap visible rows at 8 to keep the drawer compact; rest scrolls inside grid */
  const visibleRows   = Math.min(deptEmployees.length, 8);
  const gridHeight    = HEADER_HEIGHT + visibleRows * ROW_HEIGHT + 2; // +2 for border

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

          {/* Employees AG Grid */}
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
              <div
                className={`ag-theme-quartz ${styles.empGridWrapper}`}
                style={{ height: gridHeight }}
              >
                <AgGridReact
                  rowData={deptEmployees}
                  columnDefs={columnDefs}
                  defaultColDef={defaultColDef}
                  rowHeight={ROW_HEIGHT}
                  headerHeight={HEADER_HEIGHT}
                  suppressMovableColumns
                  suppressCellFocus
                  suppressHorizontalScroll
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
