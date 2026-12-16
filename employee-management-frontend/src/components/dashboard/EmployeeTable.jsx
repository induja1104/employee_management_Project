import { useState, useMemo } from 'react';
import { Search, Eye, Pencil, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { EMPLOYEES, DEPARTMENTS } from '../../data/employeeData';
import styles from './EmployeeTable.module.css';

const PAGE_SIZE_OPTIONS = [5, 10, 15];

function StatusBadge({ status }) {
  return (
    <span className={`${styles.badge} ${status === 'Active' ? styles.badgeActive : styles.badgeInactive}`}>
      <span className={styles.badgeDot} />
      {status}
    </span>
  );
}

export default function EmployeeTable() {
  const [search, setSearch]           = useState('');
  const [deptFilter, setDeptFilter]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage]               = useState(1);
  const [pageSize, setPageSize]       = useState(5);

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

  function handleSearchChange(e) {
    setSearch(e.target.value);
    setPage(1);
  }
  function handleDeptChange(e) {
    setDeptFilter(e.target.value);
    setPage(1);
  }
  function handleStatusChange(e) {
    setStatusFilter(e.target.value);
    setPage(1);
  }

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
            onChange={handleSearchChange}
          />
        </div>

        <div className={styles.filterGroup}>
          <Filter size={14} className={styles.filterIcon} />
          <select className={styles.select} value={deptFilter} onChange={handleDeptChange}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <select className={styles.select} value={statusFilter} onChange={handleStatusChange}>
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Joining Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 ? (
              <tr>
                <td colSpan={8} className={styles.empty}>
                  No employees match the current filters.
                </td>
              </tr>
            ) : (
              slice.map((emp) => (
                <tr key={emp.id} className={styles.row}>
                  <td>
                    <span className={styles.empId}>{emp.id}</span>
                  </td>
                  <td>
                    <div className={styles.nameCell}>
                      <div className={styles.avatar}>
                        {emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className={styles.empName}>{emp.name}</span>
                    </div>
                  </td>
                  <td className={styles.email}>{emp.email}</td>
                  <td>
                    <span className={styles.dept}>{emp.department}</span>
                  </td>
                  <td className={styles.designation}>{emp.designation}</td>
                  <td className={styles.date}>
                    {new Date(emp.joiningDate).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: '2-digit',
                    })}
                  </td>
                  <td><StatusBadge status={emp.status} /></td>
                  <td>
                    <div className={styles.actions}>
                      <button className={`${styles.actionBtn} ${styles.viewBtn}`} title="View">
                        <Eye size={15} />
                      </button>
                      <button className={`${styles.actionBtn} ${styles.editBtn}`} title="Edit">
                        <Pencil size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
            <ChevronLeft size={16} />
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
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
