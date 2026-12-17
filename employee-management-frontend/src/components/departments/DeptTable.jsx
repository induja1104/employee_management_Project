import { Eye, Pencil, PowerOff, Power, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './DeptTable.module.css';

const PAGE_SIZES = [5, 10, 20];

function StatusBadge({ status }) {
  return (
    <span className={`${styles.badge} ${status === 'Active' ? styles.badgeActive : styles.badgeInactive}`}>
      <span className={styles.dot} />{status}
    </span>
  );
}

function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [];
  const add   = (n) => { if (!pages.includes(n)) pages.push(n); };
  add(1);
  if (current > 3) pages.push('…');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) add(i);
  if (current < total - 2) pages.push('…');
  add(total);
  return pages;
}

export default function DeptTable({
  rows, page, pageSize, totalRows,
  selected, onSelectAll, onSelectOne,
  onView, onEdit, onToggleStatus,
  onPageChange, onPageSizeChange,
  employees,
}) {
  const totalPages  = Math.max(1, Math.ceil(totalRows / pageSize));
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someSelected= rows.some((r) => selected.has(r.id)) && !allSelected;
  const start       = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const end         = Math.min(page * pageSize, totalRows);
  const pages       = buildPages(page, totalPages);

  // For the selection bar: if all selected rows are inactive → show "Activate", else "Deactivate"
  const selectedRows = rows.filter((r) => selected.has(r.id));
  const allSelectedInactive = selectedRows.length > 0 && selectedRows.every((r) => r.status === 'Inactive');

  function getEmpCount(deptName) {
    return employees.filter((e) => e.department === deptName).length;
  }

  return (
    <div className={styles.card}>
      {/* Selection bar */}
      {selected.size > 0 && (
        <div className={styles.selBar}>
          <span>{selected.size} department{selected.size > 1 ? 's' : ''} selected</span>
          {allSelectedInactive ? (
            <button className={styles.selActivateBtn} onClick={() => onToggleStatus([...selected])}>
              <Power size={13} /> Activate selected
            </button>
          ) : (
            <button className={styles.selDeactivateBtn} onClick={() => onToggleStatus([...selected])}>
              <PowerOff size={13} /> Deactivate selected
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
                <input type="checkbox" className={styles.checkbox}
                  checked={allSelected}
                  ref={(el) => { if (el) el.indeterminate = someSelected; }}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  aria-label="Select all"
                />
              </th>
              <th>Dept ID</th>
              <th>Department Name</th>
              <th>Manager</th>
              <th>Employees</th>
              <th>Location</th>
              <th>Created Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className={styles.empty}>
                  <div className={styles.emptyInner}>
                    <span className={styles.emptyIcon}>🏢</span>
                    <strong>No departments found</strong>
                    <span>Try adjusting your search or filters.</span>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((dept) => {
                const isSelected = selected.has(dept.id);
                const empCount   = getEmpCount(dept.name);
                const manager    = employees.find((e) => e.id === dept.managerId);
                return (
                  <tr key={dept.id} className={`${styles.row} ${isSelected ? styles.rowSel : ''}`}>
                    <td className={styles.checkTd}>
                      <input type="checkbox" className={styles.checkbox}
                        checked={isSelected}
                        onChange={(e) => onSelectOne(dept.id, e.target.checked)}
                        aria-label={`Select ${dept.name}`}
                      />
                    </td>
                    <td><span className={styles.deptId}>{dept.id}</span></td>
                    <td>
                      <div className={styles.nameCell}>
                        <div className={styles.nameIcon}>
                          {dept.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className={styles.deptName}>{dept.name}</div>
                          {dept.description && (
                            <div className={styles.deptDesc}>
                              {dept.description.length > 48 ? dept.description.slice(0, 48) + '…' : dept.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className={styles.manager}>{manager ? manager.name : '—'}</td>
                    <td>
                      <span className={styles.empCount}>{empCount}</span>
                    </td>
                    <td className={styles.location}>{dept.location || '—'}</td>
                    <td className={styles.date}>
                      {dept.createdDate
                        ? new Date(dept.createdDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' })
                        : '—'}
                    </td>
                    <td><StatusBadge status={dept.status} /></td>
                    <td>
                      <div className={styles.actions}>
                        <button className={`${styles.actionBtn} ${styles.viewBtn}`} title="View" onClick={() => onView(dept)}>
                          <Eye size={14} />
                        </button>
                        <button className={`${styles.actionBtn} ${styles.editBtn}`} title="Edit" onClick={() => onEdit(dept)}>
                          <Pencil size={14} />
                        </button>
                        {dept.status === 'Inactive' ? (
                          <button
                            className={`${styles.actionBtn} ${styles.activateBtn}`}
                            title="Activate"
                            onClick={() => onToggleStatus([dept.id])}
                          >
                            <Power size={14} />
                          </button>
                        ) : (
                          <button
                            className={`${styles.actionBtn} ${styles.deactivateBtn}`}
                            title="Deactivate"
                            onClick={() => onToggleStatus([dept.id])}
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
          <select className={styles.pageSizeSelect} value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
            {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <span className={styles.pageMeta}>
          {totalRows === 0 ? 'No results' : `${start} – ${end} of ${totalRows}`}
        </span>
        <div className={styles.pageControls}>
          <button className={styles.pageBtn} disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label="Previous">
            <ChevronLeft size={15} />
          </button>
          {pages.map((p, i) =>
            p === '…'
              ? <span key={`e${i}`} className={styles.ellipsis}>…</span>
              : <button key={p} className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`} onClick={() => onPageChange(p)}>{p}</button>
          )}
          <button className={styles.pageBtn} disabled={page === totalPages} onClick={() => onPageChange(page + 1)} aria-label="Next">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
