import { useState, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Search, Eye, Pencil, Filter } from 'lucide-react';
import { EMPLOYEES, DEPARTMENTS } from '../../data/employeeData';
import styles from './EmployeeTable.module.css';

/* ── Cell renderers ─────────────────────────────────────────────────────── */

function StatusBadge({ value }) {
  return (
    <span className={`${styles.badge} ${value === 'Active' ? styles.badgeActive : styles.badgeInactive}`}>
      <span className={styles.badgeDot} />
      {value}
    </span>
  );
}

function EmpIdCell({ value }) {
  return <span className={styles.empId}>{value}</span>;
}

function NameCell({ data }) {
  if (!data) return null;
  return (
    <div className={styles.nameCell}>
      <div className={styles.avatar}>
        {data.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
      </div>
      <span className={styles.empName}>{data.name}</span>
    </div>
  );
}

function DeptCell({ value }) {
  return <span className={styles.dept}>{value}</span>;
}

function DateCell({ value }) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: '2-digit',
  });
}

function ActionsCell() {
  return (
    <div className={styles.actions}>
      <button className={`${styles.actionBtn} ${styles.viewBtn}`} title="View">
        <Eye size={15} />
      </button>
      <button className={`${styles.actionBtn} ${styles.editBtn}`} title="Edit">
        <Pencil size={15} />
      </button>
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */

export default function EmployeeTable() {
  const [search,       setSearch]       = useState('');
  const [deptFilter,   setDeptFilter]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page,         setPage]         = useState(1);
  const [pageSize,     setPageSize]     = useState(5);

  const filtered = useMemo(() => {
    return EMPLOYEES.filter((emp) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.id.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q);
      const matchDept   = !deptFilter   || emp.department === deptFilter;
      const matchStatus = !statusFilter || emp.status     === statusFilter;
      return matchSearch && matchDept && matchStatus;
    });
  }, [search, deptFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage   = Math.min(page, totalPages);
  const slice      = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const columnDefs = useMemo(() => [
    {
      field: 'id',
      headerName: 'Employee ID',
      cellRenderer: EmpIdCell,
      width: 130,
    },
    {
      headerName: 'Name',
      cellRenderer: NameCell,
      width: 190,
      sortable: false,
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1,
      minWidth: 190,
    },
    {
      field: 'department',
      headerName: 'Department',
      cellRenderer: DeptCell,
      width: 150,
    },
    {
      field: 'designation',
      headerName: 'Designation',
      width: 160,
    },
    {
      field: 'joiningDate',
      headerName: 'Joining Date',
      cellRenderer: DateCell,
      width: 140,
    },
    {
      field: 'status',
      headerName: 'Status',
      cellRenderer: StatusBadge,
      width: 120,
    },
    {
      headerName: 'Actions',
      cellRenderer: ActionsCell,
      width: 110,
      sortable: false,
      pinned: 'right',
    },
  ], []);

  const PAGE_SIZE_OPTIONS = [5, 10, 15];

  return (
    <div className={styles.card}>
      {/* Header */}
      <div className={styles.cardHeader}>
        <div>
          <h3 className={styles.title}>Recent Employees</h3>
          <p className={styles.subtitle}>
            {filtered.length} record{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Search by name, email, ID…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <div className={styles.filterGroup}>
          <Filter size={14} className={styles.filterIcon} />
          <select className={styles.select} value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <select className={styles.select} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* AG Grid */}
      <div className={`ag-theme-quartz ${styles.gridWrapper}`}>
        <AgGridReact
          rowData={slice}
          columnDefs={columnDefs}
          rowHeight={52}
          headerHeight={44}
          suppressMovableColumns
          suppressCellFocus
          noRowsOverlayComponent={() => (
            <div className={styles.empty}>No employees match the current filters.</div>
          )}
        />
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <div className={styles.pageSizeWrap}>
          <span className={styles.pageSizeLabel}>Rows per page:</span>
          <select
            className={styles.pageSizeSelect}
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
          >
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>

        <div className={styles.pageInfo}>
          {filtered.length === 0 ? '0 – 0' : `${(safePage - 1) * pageSize + 1} – ${Math.min(safePage * pageSize, filtered.length)}`}
          {' '}of {filtered.length}
        </div>

        <div className={styles.pageControls}>
          <button
            className={styles.pageBtn}
            disabled={safePage === 1}
            onClick={() => setPage((p) => p - 1)}
            aria-label="Previous page"
          >
            ‹
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
            .reduce((acc, n, idx, arr) => {
              if (idx > 0 && n - arr[idx - 1] > 1) acc.push('…');
              acc.push(n);
              return acc;
            }, [])
            .map((item, idx) =>
              item === '…' ? (
                <span key={`ellipsis-${idx}`} className={styles.ellipsis}>…</span>
              ) : (
                <button
                  key={item}
                  className={`${styles.pageBtn} ${item === safePage ? styles.pageBtnActive : ''}`}
                  onClick={() => setPage(item)}
                >
                  {item}
                </button>
              )
            )}

          <button
            className={styles.pageBtn}
            disabled={safePage === totalPages}
            onClick={() => setPage((p) => p + 1)}
            aria-label="Next page"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
