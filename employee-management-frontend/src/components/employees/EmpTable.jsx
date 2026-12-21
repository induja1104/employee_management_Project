import { useMemo, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Eye, Pencil, PowerOff, Power } from 'lucide-react';
import styles from './EmpTable.module.css';

/* ── Cell renderers ─────────────────────────────────────────────────────── */

function StatusCell({ value }) {
  const cls =
    value === 'Active'   ? styles.statusActive   :
    value === 'Inactive' ? styles.statusInactive  :
                           styles.statusLeave;
  return (
    <span className={cls}>
      <span className={styles.dot} />{value}
    </span>
  );
}

function TypeCell({ value }) {
  return <span className={styles.typeText}>{value}</span>;
}

function NameCell({ data }) {
  if (!data) return null;
  return (
    <div className={styles.nameCell}>
      <div className={styles.avatar}>
        {data.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
      </div>
      <div>
        <div className={styles.empName}>{data.name}</div>
        <div className={styles.empLocation}>{data.location}</div>
      </div>
    </div>
  );
}

function DateCell({ value }) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: '2-digit',
  });
}

function EmpIdCell({ value }) {
  return <span className={styles.empId}>{value}</span>;
}

function DeptCell({ value }) {
  return <span className={styles.deptText}>{value}</span>;
}

/* ── Main component ─────────────────────────────────────────────────────── */

export default function EmpTable({
  rows, page, pageSize, totalRows,
  selected, onSelectAll, onSelectOne,
  onView, onEdit, onToggleStatus,
  onPageChange, onPageSizeChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const start      = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const end        = Math.min(page * pageSize, totalRows);

  const selectedRows        = rows.filter((r) => selected.has(r.id));
  const allSelectedInactive = selectedRows.length > 0 && selectedRows.every((r) => r.status === 'Inactive');

  /* Actions renderer needs stable ref */
  const ActionsCell = useCallback(({ data }) => {
    if (!data) return null;
    return (
      <div className={styles.actions}>
        <button className={`${styles.actionBtn} ${styles.viewBtn}`} title="View" onClick={() => onView(data)}>
          <Eye size={14} />
        </button>
        <button className={`${styles.actionBtn} ${styles.editBtn}`} title="Edit" onClick={() => onEdit(data)}>
          <Pencil size={14} />
        </button>
        {data.status === 'Inactive' ? (
          <button className={`${styles.actionBtn} ${styles.activateBtn}`} title="Activate" onClick={() => onToggleStatus([data.id])}>
            <Power size={14} />
          </button>
        ) : (
          <button className={`${styles.actionBtn} ${styles.deactivateBtn}`} title="Deactivate" onClick={() => onToggleStatus([data.id])}>
            <PowerOff size={14} />
          </button>
        )}
      </div>
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onView, onEdit, onToggleStatus]);

  const CheckboxCell = useCallback(({ data }) => {
    if (!data) return null;
    return (
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={selected.has(data.id)}
        onChange={(e) => onSelectOne(data.id, e.target.checked)}
        aria-label={`Select ${data.name}`}
      />
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, onSelectOne]);

  const allSelected  = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someSelected = rows.some((r) => selected.has(r.id)) && !allSelected;

  const CheckboxHeader = useCallback(() => (
    <input
      type="checkbox"
      className={styles.checkbox}
      checked={allSelected}
      ref={(el) => { if (el) el.indeterminate = someSelected; }}
      onChange={(e) => onSelectAll(e.target.checked)}
      aria-label="Select all"
    />
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [allSelected, someSelected, onSelectAll]);

  const columnDefs = useMemo(() => [
    {
      headerComponent: CheckboxHeader,
      cellRenderer: CheckboxCell,
      width: 44,
      minWidth: 44,
      maxWidth: 44,
      sortable: false,
      filter: false,
      resizable: false,
      pinned: 'left',
    },
    {
      field: 'id',
      headerName: 'Employee ID',
      cellRenderer: EmpIdCell,
      width: 115,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'Employee Name',
      cellRenderer: NameCell,
      width: 185,
      sortable: false,
      filter: false,
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 200,
      filter: 'agTextColumnFilter',
    },
    {
      field: 'department',
      headerName: 'Department',
      cellRenderer: DeptCell,
      width: 140,
      filter: 'agTextColumnFilter',
    },
    {
      field: 'designation',
      headerName: 'Designation',
      width: 145,
      filter: 'agTextColumnFilter',
    },
    {
      field: 'employmentType',
      headerName: 'Emp. Type',
      cellRenderer: TypeCell,
      width: 115,
      filter: 'agTextColumnFilter',
    },
    {
      field: 'joiningDate',
      headerName: 'Joining Date',
      cellRenderer: DateCell,
      width: 125,
      filter: 'agDateColumnFilter',
    },
    {
      field: 'status',
      headerName: 'Status',
      cellRenderer: StatusCell,
      width: 105,
      filter: 'agTextColumnFilter',
    },
    {
      headerName: 'Actions',
      cellRenderer: ActionsCell,
      width: 110,
      sortable: false,
      filter: false,
      pinned: 'right',
    },
  ], [CheckboxHeader, CheckboxCell, ActionsCell]);

  const PAGE_SIZES = [10, 20, 50];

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

      {/* AG Grid */}
      <div className={`ag-theme-quartz ${styles.gridWrapper}`}>
        <AgGridReact
          rowData={rows}
          columnDefs={columnDefs}
          rowHeight={40}
          headerHeight={38}
          defaultColDef={{ cellStyle: { display: 'flex', alignItems: 'center' } }}
          suppressMovableColumns
          suppressCellFocus
          noRowsOverlayComponent={() => (
            <div className={styles.emptyInner}>
              <span className={styles.emptyIcon}>🔍</span>
              <strong>No employees found</strong>
              <span>Try adjusting your search or filters.</span>
            </div>
          )}
        />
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
            ‹
          </button>
          {buildPages(page, totalPages).map((p, i) =>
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
            ›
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
