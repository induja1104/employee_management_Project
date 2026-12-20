import { useState, useEffect } from 'react';
import { X, Building2, FileText, MapPin, MapPinned } from 'lucide-react';
import Toggle      from '../ui/Toggle';
import SearchSelect from '../ui/SearchSelect';
import { getManagerEmployees } from '../../data/departmentData';
import { COUNTRIES, STATES_BY_COUNTRY } from '../../data/locationData';
import styles from './DeptModal.module.css';

const EMPTY = {
  name: '', description: '', managerId: '', location: '', status: 'Active',
};

function validate(form) {
  const e = {};
  if (!form.name.trim()) e.name = 'Department name is required.';
  return e;
}

export default function DeptModal({ open, mode, department, employees, onClose, onSave, loading = false, apiError = null }) {
  const [form,    setForm]    = useState(EMPTY);
  const [errors,  setErrors]  = useState({});
  const [country, setCountry] = useState('');
  const [state,   setState]   = useState('');

  useEffect(() => {
    if (!open) return;
    setErrors({});

    // Re-derive the country/state selections from the stored location string
    // ("State, Country") so both selects show values in edit mode.
    let initCountry = '';
    let initState   = '';
    if (mode === 'edit' && department?.location) {
      const [statePart, countryPart] = department.location.split(', ');
      if (COUNTRIES.includes(countryPart) && STATES_BY_COUNTRY[countryPart]?.includes(statePart)) {
        initCountry = countryPart;
        initState   = statePart;
      } else if (COUNTRIES.includes(department.location)) {
        initCountry = department.location;
      }
    }
    setCountry(initCountry);
    setState(initState);

    setForm(mode === 'edit' && department
      ? { name: department.name, description: department.description ?? '',
          managerId: department.managerId ?? '', location: department.location ?? '',
          status: department.status ?? 'Active' }
      : EMPTY
    );
  }, [open, mode, department]);

  if (!open) return null;

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function handleCountryChange(c) {
    setCountry(c);
    setState('');
    set('location', c);
  }

  function handleStateChange(s) {
    setState(s);
    set('location', s && country ? `${s}, ${country}` : country);
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave(form);
  }

  const isEdit    = mode === 'edit';
  const title     = isEdit ? 'Edit Department' : 'Add Department';
  const saveLabel = isEdit ? 'Save Changes'   : 'Add';

  const isValid = form.name.trim() !== '';

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><Building2 size={16} /></div>
            <div>
              <h2 className={styles.title}>{title}</h2>
              <p className={styles.subtitle}>
                {isEdit ? 'Update the department details below.' : 'Fill in the details to create a new department.'}
              </p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {/* Body — the only scrollable region */}
        <form id="department-modal-form" className={styles.body} onSubmit={handleSubmit} noValidate>

          {/* API error banner */}
          {apiError && (
            <div className={styles.apiError} role="alert">
              {apiError}
            </div>
          )}

          {/* Department Name */}
          <div className={styles.field}>
            <label className={styles.label}>Department Name <span className={styles.req}>*</span></label>
            <div className={styles.inputWrap}>
              <Building2 size={14} className={styles.inputIcon} />
              <input
                className={`${styles.input} ${errors.name ? styles.inputErr : ''}`}
                placeholder="e.g. Engineering"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
              />
            </div>
            {errors.name && <span className={styles.errMsg}>{errors.name}</span>}
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label className={styles.label}>Description</label>
            <div className={styles.inputWrap}>
              <FileText size={14} className={`${styles.inputIcon} ${styles.textareaIcon}`} />
              <textarea
                className={styles.textarea}
                placeholder="Briefly describe this department's responsibilities…"
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                rows={3}
              />
            </div>
          </div>

          {/* Two-col grid */}
          <div className={styles.grid}>
            {/* Manager */}
            {/* Manager — country sits beside it */}
            <div className={styles.field}>
              <label className={styles.label}>Department Manager</label>
              <SearchSelect
                options={[
                  { value: '', label: 'Select manager' },
                  ...getManagerEmployees(employees).map((e) => ({
                    value: e.id,
                    label: `${e.name} — ${e.designation}`,
                  })),
                ]}
                value={form.managerId}
                onChange={(v) => set('managerId', v)}
                placeholder="Select manager"
                searchPlaceholder="Search managers…"
              />
            </div>

            {/* Country — beside the manager select */}
            <div className={styles.field}>
              <label className={styles.label}>Country</label>
              <SearchSelect
                options={COUNTRIES.map((c) => ({ value: c, label: c }))}
                value={country}
                onChange={handleCountryChange}
                placeholder="Select country"
                searchPlaceholder="Search countries…"
                icon={<MapPin size={14} />}
              />
            </div>

            {/* State — under the manager select */}
            <div className={styles.field}>
              <label className={styles.label}>State</label>
              <SearchSelect
                options={(STATES_BY_COUNTRY[country] ?? []).map((s) => ({ value: s, label: s }))}
                value={state}
                onChange={handleStateChange}
                placeholder="Select state"
                searchPlaceholder="Search states…"
                disabled={!country}
                icon={<MapPinned size={14} />}
              />
            </div>

            {/* Department Status — beside the state select */}
            <div className={styles.field}>
              <label className={styles.label}>Department Status</label>
              <div className={styles.toggleRow}>
                <Toggle
                  checked={form.status === 'Active'}
                  onChange={(v) => set('status', v ? 'Active' : 'Inactive')}
                  label={form.status === 'Active' ? 'Active' : 'Inactive'}
                />
              </div>
            </div>
          </div>

        </form>

        {/* Footer — fixed at the bottom of the dialog */}
        <div className={styles.footer}>
          {/* X close — visible on mobile only */}
          <button type="button" className={styles.footerCloseBtn} onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            type="submit"
            form="department-modal-form"
            className={`${styles.saveBtn} ${(!isValid || loading) ? styles.saveBtnDisabled : ''}`}
            disabled={!isValid || loading}
          >
            {loading ? 'Saving…' : saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
