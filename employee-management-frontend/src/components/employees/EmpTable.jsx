import { Eye, Pencil, PowerOff, Power, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './EmpTable.module.css';

const PAGE_SIZES = [10, 20, 50];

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

function TypeBadge({ type }) {
  return <span className={styles.typeBadge}>{type}</span>;
}

export default function EmpTable({
  rows, page, pageSize, totalRows,
  selected, onSelectAll, onSelectOne,
  onView, onEdit, onToggleStatus,
  onPageChange, onPageSizeChange,
  loading = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someSelected = rows.some((r) => selected.has(r.id)) && !allSelected;

  const start = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const end   = Math.min(page * pageSize, totalRows);

  const pages = buildPages(page, totalPages);

  const selectedRows = rows.filter((r) => selected.has(r.id));
  const allSelectedInactive = selectedRows.length > 0 && selectedRows.every((r) => r.status === 'Inactive');

  return (
    <div className={styles.card}>
      {/* Selection bar */}
      {selected.size > 0 && (
        <div className={styles.selectionBar}>
          <span>{selected.size} employee{selected.size > 1 ? 's' : ''} selected</span>
          {allSelectedInactive ? (
            <button className={styles.selBarActivateBtn} onClick={() => onToggleStatus([...selected])}>
              <Power size={14} /> Activate selected
            </button>
          ) : (
            <button className={styles.selBarDeactivateBtn} onClick={() => onToggleStatus([...selected])}>
              <PowerOff size={14} /> Deactivate selected
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.checkTh}>
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={allSelected}
                  ref={(el) => { if (el) el.indeterminate = someSelected; }}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  aria-label="Select all"
                />
              </th>
              <th>Employee ID</th>
              <th>Employee Name</th>
              <th>Department</th>
              <th>Emp. Type</th>
              <th>Joining Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className={styles.empty}>
                  <div className={styles.emptyInner}>
                    <span className={styles.emptyIcon}>🔍</span>
                    <strong>{loading ? 'Loading employees…' : 'No employees found'}</strong>
                    <span>{loading ? 'Fetching the latest data from the server.' : 'Try adjusting your search or filters.'}</span>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((emp) => {
                const isSelected = selected.has(emp.id);
                return (
                  <tr key={emp.id} className={`${styles.row} ${isSelected ? styles.rowSelected : ''}`}>
                    <td className={styles.checkTd}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={isSelected}
                        onChange={(e) => onSelectOne(emp.id, e.target.checked)}
                        aria-label={`Select ${emp.name}`}
                      />
                    </td>
                    <td>
                      <span className={styles.empId}>{emp.employeeCode}</span>
                    </td>
                    <td>
                      <div className={styles.nameCell}>
                        <div className={styles.avatar}>
                          {emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <div className={styles.empName}>{emp.name}</div>
                          <div className={styles.empLocation}>{emp.location}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={styles.deptBadge}>{emp.department}</span>
                    </td>
                    <td><TypeBadge type={emp.employmentType} /></td>
                    <td className={styles.date}>
                      {emp.joiningDate
                        ? (() => {
                            const [y, m, d] = emp.joiningDate.split('-');
                            return new Date(y, m - 1, d).toLocaleDateString('en-US', {
                              year: 'numeric', month: 'short', day: '2-digit',
                            });
                          })()
                        : '—'}
                    </td>
                    <td><StatusBadge status={emp.status} /></td>
                    <td>
                      <div className={styles.actions}>
                        <button
                          className={`${styles.actionBtn} ${styles.viewBtn}`}
                          title="View"
                          onClick={() => onView(emp)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          className={`${styles.actionBtn} ${styles.editBtn}`}
                          title="Edit"
                          onClick={() => onEdit(emp)}
                        >
                          <Pencil size={14} />
                        </button>
                        {emp.status === 'Inactive' ? (
                          <button
                            className={`${styles.actionBtn} ${styles.activateBtn}`}
                            title="Activate"
                            onClick={() => onToggleStatus([emp.id])}
                          >
                            <Power size={14} />
                          </button>
                        ) : (
                          <button
                            className={`${styles.actionBtn} ${styles.deactivateBtn}`}
                            title="Deactivate"
                            onClick={() => onToggleStatus([emp.id])}
                          >
                            <PowerOff size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <div className={styles.pageSizeWrap}>
          <span className={styles.pageMeta}>Rows per page:</span>
          <select
            className={styles.pageSizeSelect}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <div className={styles.pageMeta}>
          {totalRows === 0 ? 'No results' : `${start} – ${end} of ${totalRows}`}
        </div>

        <div className={styles.pageControls}>
          <button className={styles.pageBtn} disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label="Previous">
            <ChevronLeft size={15} />
          </button>
          {pages.map((p, i) =>
            p === '…' ? (
              <span key={`e${i}`} className={styles.ellipsis}>…</span>
            ) : (
              <button
                key={p}
                className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            )
          )}
          <button className={styles.pageBtn} disabled={page === totalPages} onClick={() => onPageChange(page + 1)} aria-label="Next">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [];
  const add = (n) => { if (!pages.includes(n)) pages.push(n); };
  add(1);
  if (current > 3) pages.push('…');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) add(i);
  if (current < total - 2) pages.push('…');
  add(total);
  return pages;
}
