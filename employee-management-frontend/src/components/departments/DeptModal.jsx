import { useState, useEffect } from 'react';
import { X, Building2, FileText, User, MapPin } from 'lucide-react';
import Toggle   from '../ui/Toggle';
import { LOCATIONS, getManagerEmployees } from '../../data/departmentData';
import styles from './DeptModal.module.css';

const EMPTY = {
  name: '', description: '', managerId: '', location: '', status: 'Active',
};

function validate(form) {
  const e = {};
  if (!form.name.trim()) e.name = 'Department name is required.';
  return e;
}

export default function DeptModal({ open, mode, department, employees, onClose, onSave }) {
  const [form,   setForm]   = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      mode === 'edit' && department
        ? {
            name:        department.name,
            description: department.description ?? '',
            managerId:   department.managerId   ?? '',
            location:    department.location    ?? '',
            status:      department.status      ?? 'Active',
          }
        : EMPTY
    );
  }, [open, mode, department]);

  if (!open) return null;

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave(form);
    onClose();
  }

  const isEdit    = mode === 'edit';
  const title     = isEdit ? 'Edit Department' : 'Add Department';
  const saveLabel = isEdit ? 'Save Changes'    : 'Add Department';

  // Button is enabled only when the one *-marked required field has a value
  const isValid = form.name.trim() !== '';

  /* Give the form an id so the submit button outside it still works */
  const FORM_ID = 'dept-modal-form';

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* ── Fixed header ── */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><Building2 size={16} /></div>
            <div>
              <h2 className={styles.title}>{title}</h2>
              <p className={styles.subtitle}>
                {isEdit
                  ? 'Update the department details below.'
                  : 'Fill in the details to create a new department.'}
              </p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* ── Scrollable body — form fields only ── */}
        <form
          id={FORM_ID}
          className={styles.body}
          onSubmit={handleSubmit}
          noValidate
        >
          {/* Department Name */}
          <div className={styles.field}>
            <label className={styles.label}>
              Department Name <span className={styles.req}>*</span>
            </label>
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

          {/* Manager + Location */}
          <div className={styles.grid}>
            <div className={styles.field}>
              <label className={styles.label}>Department Manager</label>
              <div className={styles.inputWrap}>
                <User size={14} className={styles.inputIcon} />
                <select
                  className={styles.select}
                  value={form.managerId}
                  onChange={(e) => set('managerId', e.target.value)}
                >
                  <option value="">Select manager</option>
                  {getManagerEmployees(employees).map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.designation}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Location</label>
              <div className={styles.inputWrap}>
                <MapPin size={14} className={styles.inputIcon} />
                <select
                  className={styles.select}
                  value={form.location}
                  onChange={(e) => set('location', e.target.value)}
                >
                  <option value="">Select location</option>
                  {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Status toggle */}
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
        </form>

        {/* ── Fixed footer — outside the form, always at the bottom ── */}
        <div className={styles.footer}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
          >
            Cancel
          </button>
          {/* form="…" links this submit button to the form above */}
          <button
            type="submit"
            form={FORM_ID}
            className={styles.saveBtn}
            disabled={!isValid}
          >
            {saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
