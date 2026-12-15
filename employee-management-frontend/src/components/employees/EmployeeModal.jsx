import { useState, useEffect } from 'react';
import { X, User, Mail, Phone, MapPin, Briefcase, Building2, Calendar } from 'lucide-react';
import { DEPARTMENTS, DESIGNATIONS, EMPLOYMENT_TYPES, ALL_SKILLS, STATUSES } from '../../data/employeeData';
import styles from './EmployeeModal.module.css';

const EMPTY_FORM = {
  name: '', email: '', phone: '', location: '',
  department: '', designation: '', employmentType: 'Full-time',
  joiningDate: '', status: 'Active', skills: [],
};

function Field({ label, error, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.fieldLabel}>{label}</label>
      {children}
      {error && <span className={styles.fieldError}>{error}</span>}
    </div>
  );
}

function validate(form) {
  const e = {};
  if (!form.name.trim())         e.name         = 'Full name is required.';
  if (!form.email.trim())        e.email        = 'Email is required.';
  else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.';
  if (!form.department)          e.department   = 'Department is required.';
  if (!form.designation)         e.designation  = 'Designation is required.';
  if (!form.employmentType)      e.employmentType = 'Employment type is required.';
  if (!form.joiningDate)         e.joiningDate  = 'Joining date is required.';
  return e;
}

export default function EmployeeModal({ open, mode, employee, onClose, onSave }) {
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setErrors({});
      setForm(mode === 'edit' && employee
        ? { ...EMPTY_FORM, ...employee, skills: employee.skills ?? [] }
        : EMPTY_FORM
      );
    }
  }, [open, mode, employee]);

  if (!open) return null;

  const title    = mode === 'edit' ? 'Edit Employee' : 'Add New Employee';
  const saveLabel = mode === 'edit' ? 'Save Changes' : 'Add Employee';

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function toggleSkill(skill) {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill)
        ? f.skills.filter((s) => s !== skill)
        : [...f.skills, skill],
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave(form);
    onClose();
  }

  const availableDesignations = form.department ? DESIGNATIONS[form.department] ?? [] : [];

  // Button is enabled only when every *-marked required field is valid
  const isValid =
    form.name.trim() !== '' &&
    /\S+@\S+\.\S+/.test(form.email.trim()) &&
    form.department !== '' &&
    form.designation !== '' &&
    form.employmentType !== '' &&
    form.joiningDate !== '';

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div>
            <h2 className={styles.modalTitle}>{title}</h2>
            <p className={styles.modalSubtitle}>
              {mode === 'edit' ? 'Update the employee information below.' : 'Fill in the details to onboard a new employee.'}
            </p>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {/* Body */}
        <form className={styles.body} onSubmit={handleSubmit} noValidate>
          <div className={styles.grid}>

            {/* Name */}
            <Field label="Full Name *" error={errors.name}>
              <div className={styles.inputWrap}>
                <User size={14} className={styles.inputIcon} />
                <input
                  className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                  placeholder="e.g. James Anderson"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                />
              </div>
            </Field>

            {/* Email */}
            <Field label="Email Address *" error={errors.email}>
              <div className={styles.inputWrap}>
                <Mail size={14} className={styles.inputIcon} />
                <input
                  type="email"
                  className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                  placeholder="e.g. james@company.com"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                />
              </div>
            </Field>

            {/* Phone */}
            <Field label="Phone">
              <div className={styles.inputWrap}>
                <Phone size={14} className={styles.inputIcon} />
                <input
                  className={styles.input}
                  placeholder="e.g. +1 (555) 000-0000"
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                />
              </div>
            </Field>

            {/* Location */}
            <Field label="Location">
              <div className={styles.inputWrap}>
                <MapPin size={14} className={styles.inputIcon} />
                <input
                  className={styles.input}
                  placeholder="e.g. New York, NY"
                  value={form.location}
                  onChange={(e) => set('location', e.target.value)}
                />
              </div>
            </Field>

            {/* Department */}
            <Field label="Department *" error={errors.department}>
              <div className={styles.inputWrap}>
                <Building2 size={14} className={styles.inputIcon} />
                <select
                  className={`${styles.select} ${errors.department ? styles.inputError : ''}`}
                  value={form.department}
                  onChange={(e) => { set('department', e.target.value); set('designation', ''); }}
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </Field>

            {/* Designation */}
            <Field label="Designation *" error={errors.designation}>
              <div className={styles.inputWrap}>
                <Briefcase size={14} className={styles.inputIcon} />
                <select
                  className={`${styles.select} ${errors.designation ? styles.inputError : ''}`}
                  value={form.designation}
                  onChange={(e) => set('designation', e.target.value)}
                  disabled={!form.department}
                >
                  <option value="">{form.department ? 'Select designation' : 'Select department first'}</option>
                  {availableDesignations.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </Field>

            {/* Employment Type */}
            <Field label="Employment Type *" error={errors.employmentType}>
              <div className={styles.inputWrap}>
                <Briefcase size={14} className={styles.inputIcon} />
                <select
                  className={`${styles.select} ${errors.employmentType ? styles.inputError : ''}`}
                  value={form.employmentType}
                  onChange={(e) => set('employmentType', e.target.value)}
                >
                  {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </Field>

            {/* Joining Date */}
            <Field label="Joining Date *" error={errors.joiningDate}>
              <div className={styles.inputWrap}>
                <Calendar size={14} className={styles.inputIcon} />
                <input
                  type="date"
                  className={`${styles.input} ${errors.joiningDate ? styles.inputError : ''}`}
                  value={form.joiningDate}
                  onChange={(e) => set('joiningDate', e.target.value)}
                />
              </div>
            </Field>

            {/* Status — full width */}
            <Field label="Status">
              <div className={styles.radioGroup}>
                {STATUSES.map((s) => (
                  <label key={s} className={`${styles.radioLabel} ${form.status === s ? styles.radioLabelSelected : ''}`}>
                    <input
                      type="radio"
                      className={styles.radioInput}
                      name="modal-status"
                      value={s}
                      checked={form.status === s}
                      onChange={() => set('status', s)}
                    />
                    {s}
                  </label>
                ))}
              </div>
            </Field>
          </div>

          {/* Skills — full width */}
          <div className={styles.skillSection}>
            <label className={styles.fieldLabel}>Skills</label>
            <div className={styles.skillGrid}>
              {ALL_SKILLS.map((skill) => {
                const checked = form.skills.includes(skill);
                return (
                  <label key={skill} className={`${styles.skillChip} ${checked ? styles.skillChipSelected : ''}`}>
                    <input
                      type="checkbox"
                      className={styles.skillInput}
                      checked={checked}
                      onChange={() => toggleSkill(skill)}
                    />
                    {skill}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.saveBtn} disabled={!isValid}>{saveLabel}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
