import { useMemo, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Eye, Pencil, PowerOff, Power } from 'lucide-react';
import styles from './DeptTable.module.css';

/* ── Cell renderers ─────────────────────────────────────────────────────── */

function StatusCell({ value }) {
  const cls = value === 'Active' ? styles.statusActive : styles.statusInactive;
  return (
    <span className={cls}>
      <span className={styles.dot} />{value}
    </span>
  );
}

function DeptIdCell({ value }) {
  return <span className={styles.deptId}>{value}</span>;
}

function DateCell({ value }) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: '2-digit',
  });
}

function EmpCountCell({ value }) {
  return <span className={styles.empCount}>{value ?? 0}</span>;
}

/* ── Main component ─────────────────────────────────────────────────────── */

export default function DeptTable({
  rows, page, pageSize, totalRows,
  selected, onSelectAll, onSelectOne,
  onView, onEdit, onToggleStatus,
  onPageChange, onPageSizeChange,
  employees, loading,
}) {
  const totalPages       = Math.max(1, Math.ceil(totalRows / pageSize));
  const start            = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const end              = Math.min(page * pageSize, totalRows);
  const allSelected      = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someSelected     = rows.some((r) => selected.has(r.id)) && !allSelected;
  const selectedRows     = rows.filter((r) => selected.has(r.id));
  const allSelectedInactive = selectedRows.length > 0 && selectedRows.every((r) => r.status === 'Inactive');

  /* Enrich rows with employee count so AG Grid can use it as a plain field */
  const enrichedRows = useMemo(() =>
    rows.map((dept) => ({
      ...dept,
      empCount: employees.filter((e) => e.department === dept.name).length,
    })),
  [rows, employees]);

  /* Stable cell renderers */
  const NameCell = useCallback(({ data }) => {
    if (!data) return null;
    return <span className={styles.deptName}>{data.name}</span>;
  }, []);

  const ActionsCell = useCallback(({ data }) => {
    if (!data) return null;
    return (
      <div className={styles.actions}>
        <button className={`${styles.actionBtn} ${styles.viewBtn}`} title="View" onClick={() => onView(data)}>
          <Eye size={14} />
        </button>
        <button
          className={`${styles.actionBtn} ${styles.editBtn}`}
          title={data.status === 'Inactive' ? 'Activate this department to edit it' : 'Edit'}
          disabled={data.status === 'Inactive'}
          style={data.status === 'Inactive' ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
          onClick={() => onEdit(data)}
        >
          <Pencil size={14} />
        </button>
        {data.status === 'Inactive' ? (
          <button className={`${styles.actionBtn} ${styles.activateBtn}`} title="Activate" onClick={() => onToggleStatus([data.uuid])}>
            <Power size={14} />
          </button>
        ) : (
          <button className={`${styles.actionBtn} ${styles.deactivateBtn}`} title="Deactivate" onClick={() => onToggleStatus([data.uuid])}>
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
      headerName: 'Dept ID',
      cellRenderer: DeptIdCell,
      width: 105,
      filter: 'agTextColumnFilter',
    },
    {
      field: 'name',
      headerName: 'Department Name',
      cellRenderer: NameCell,
      width: 200,
      minWidth: 160,
      filter: 'agTextColumnFilter',
    },
    {
      field: 'empCount',
      headerName: 'Employees',
      cellRenderer: EmpCountCell,
      width: 100,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'location',
      headerName: 'Location',
      width: 180,
      minWidth: 160,
      filter: 'agTextColumnFilter',
      valueFormatter: ({ value }) => value || '—',
    },
    {
      field: 'createdDate',
      headerName: 'Created Date',
      cellRenderer: DateCell,
      width: 130,
      filter: 'agDateColumnFilter',
    },
    {
      field: 'status',
      headerName: 'Status',
      cellRenderer: StatusCell,
      width: 110,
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
  ], [CheckboxHeader, CheckboxCell, NameCell, ActionsCell]);

  const PAGE_SIZES = [5, 10, 20];

  return (
    <div className={styles.card}>
      {/* Selection bar */}
      {selected.size > 0 && (
        <div className={styles.selBar}>
          <span>{selected.size} department{selected.size > 1 ? 's' : ''} selected</span>
          {allSelectedInactive ? (
            <button className={styles.selActivateBtn} onClick={() => onToggleStatus(rows.filter((r) => selected.has(r.id)).map((r) => r.uuid))}>
              <Power size={13} /> Activate selected
            </button>
          ) : (
            <button className={styles.selDeactivateBtn} onClick={() => onToggleStatus(rows.filter((r) => selected.has(r.id)).map((r) => r.uuid))}>
              <PowerOff size={13} /> Deactivate selected
            </button>
          )}
        </div>
      )}

      {/* AG Grid */}
      <div className={`ag-theme-quartz ${styles.gridWrapper}`}>
        <AgGridReact
          rowData={enrichedRows}
          columnDefs={columnDefs}
          rowHeight={40}
          headerHeight={38}
          defaultColDef={{ cellStyle: { display: 'flex', alignItems: 'center' } }}
          suppressMovableColumns
          suppressCellFocus
          noRowsOverlayComponent={() => (
            <div className={styles.emptyInner}>
              {loading ? (
                <>
                  <span className={styles.emptyIcon}>⏳</span>
                  <strong>Loading departments…</strong>
                </>
              ) : (
                <>
                  <span className={styles.emptyIcon}>🏢</span>
                  <strong>No departments found</strong>
                  <span>Try adjusting your search or filters.</span>
                </>
              )}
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
        <span className={styles.pageMeta}>
          {totalRows === 0 ? 'No results' : `${start} – ${end} of ${totalRows}`}
        </span>
        <div className={styles.pageControls}>
          <button className={styles.pageBtn} disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label="Previous">
            ‹
          </button>
          {buildPages(page, totalPages).map((p, i) =>
            p === '…'
              ? <span key={`e${i}`} className={styles.ellipsis}>…</span>
              : <button key={p} className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`} onClick={() => onPageChange(p)}>{p}</button>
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
  const add   = (n) => { if (!pages.includes(n)) pages.push(n); };
  add(1);
  if (current > 3) pages.push('…');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) add(i);
  if (current < total - 2) pages.push('…');
  add(total);
  return pages;
}
