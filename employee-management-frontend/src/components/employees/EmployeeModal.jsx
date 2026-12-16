import { useState, useEffect, useRef } from 'react';
import { X, User, Mail, Phone, Briefcase, Calendar, ChevronDown, Search, Check } from 'lucide-react';
import { DEPARTMENTS, DESIGNATIONS, EMPLOYMENT_TYPES, ALL_SKILLS, STATUSES } from '../../data/employeeData';
import { COUNTRIES, STATES_BY_COUNTRY, PHONE_COUNTRIES } from '../../data/locationData';
import SearchSelect from '../ui/SearchSelect';
import styles from './EmployeeModal.module.css';

const EMPTY_FORM = {
  name: '', email: '', phoneCountryCode: 'IN', phoneNumber: '', location: '',
  department: '', designation: '', employmentType: 'Full-time',
  joiningDate: '', status: 'Active', skills: [],
};

// ─── Inline phone country picker ─────────────────────────────────────────────
function PhoneCountryPicker({ value, onChange }) {
  const [open,  setOpen]  = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef  = useRef(null);
  const inputRef = useRef(null);

  const selected = PHONE_COUNTRIES.find((c) => c.code === value) ?? PHONE_COUNTRIES[0];

  const filtered = query
    ? PHONE_COUNTRIES.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.dialCode.includes(query)
      )
    : PHONE_COUNTRIES;

  useEffect(() => {
    function handleOut(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false); setQuery('');
      }
    }
    document.addEventListener('mousedown', handleOut);
    return () => document.removeEventListener('mousedown', handleOut);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  return (
    <div className={styles.phonePickerWrap} ref={wrapRef}>
      <button
        type="button"
        className={`${styles.phonePickerBtn} ${open ? styles.phonePickerBtnOpen : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label="Select country code"
      >
        <span className={styles.phonePickerFlag}>{selected.code}</span>
        <span className={styles.phonePickerDial}>{selected.dialCode}</span>
        <ChevronDown size={12} className={`${styles.phonePickerChevron} ${open ? styles.phonePickerChevronOpen : ''}`} />
      </button>

      {open && (
        <div className={styles.phonePickerPanel}>
          <div className={styles.phonePickerSearch}>
            <Search size={12} className={styles.phonePickerSearchIcon} />
            <input
              ref={inputRef}
              className={styles.phonePickerSearchInput}
              type="text"
              placeholder="Search country…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className={styles.phonePickerList}>
            {filtered.length === 0 ? (
              <div className={styles.phonePickerNoResults}>No results</div>
            ) : (
              filtered.map((c) => (
                <div
                  key={c.code}
                  className={`${styles.phonePickerOption} ${c.code === value ? styles.phonePickerOptionSelected : ''}`}
                  onClick={() => { onChange(c.code); setOpen(false); setQuery(''); }}
                >
                  <span className={styles.phonePickerOptionCode}>{c.code}</span>
                  <span className={styles.phonePickerOptionName}>{c.name}</span>
                  <span className={styles.phonePickerOptionDial}>{c.dialCode}</span>
                  {c.code === value && <Check size={12} className={styles.phonePickerOptionCheck} />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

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
  // Phone: only validate if a number has been entered
  if (form.phoneNumber.trim()) {
    const country = PHONE_COUNTRIES.find((c) => c.code === form.phoneCountryCode);
    const digits  = form.phoneNumber.replace(/\D/g, '');
    if (country && digits.length !== country.digits) {
      e.phoneNumber = `Please enter a valid mobile number.`;
    }
  }
  return e;
}

export default function EmployeeModal({ open, mode, employee, onClose, onSave }) {
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [errors,  setErrors]  = useState({});
  const [locCountry, setLocCountry] = useState('');
  const [locState,   setLocState]   = useState('');

  useEffect(() => {
    if (open) {
      setErrors({});
      setLocCountry('');
      setLocState('');
      setForm(mode === 'edit' && employee
        ? { ...EMPTY_FORM, ...employee, skills: employee.skills ?? [],
            phoneCountryCode: employee.phoneCountryCode ?? 'IN',
            phoneNumber: employee.phoneNumber ?? '' }
        : EMPTY_FORM
      );
    }
  }, [open, mode, employee]);

  if (!open) return null;

  const title    = mode === 'edit' ? 'Edit Employee' : 'Add New Employee';
  const saveLabel = mode === 'edit' ? 'Save Changes' : 'Add';

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  // Location handlers
  function handleLocCountry(c) {
    setLocCountry(c);
    setLocState('');
    set('location', c);
  }
  function handleLocState(s) {
    setLocState(s);
    set('location', s && locCountry ? `${s}, ${locCountry}` : locCountry);
  }

  // Phone number live validation
  function handlePhoneNumber(val) {
    const digits = val.replace(/\D/g, '');
    set('phoneNumber', digits);
    if (digits.length > 0) {
      const country = PHONE_COUNTRIES.find((c) => c.code === form.phoneCountryCode);
      if (country && digits.length !== country.digits) {
        setErrors((e) => ({ ...e, phoneNumber: 'Please enter a valid mobile number.' }));
      } else {
        setErrors((e) => ({ ...e, phoneNumber: undefined }));
      }
    } else {
      setErrors((e) => ({ ...e, phoneNumber: undefined }));
    }
  }

  function handlePhoneCountry(code) {
    set('phoneCountryCode', code);
    // Re-validate existing number against new country
    if (form.phoneNumber) {
      const country = PHONE_COUNTRIES.find((c) => c.code === code);
      const digits  = form.phoneNumber.replace(/\D/g, '');
      if (country && digits.length !== country.digits) {
        setErrors((e) => ({ ...e, phoneNumber: 'Please enter a valid mobile number.' }));
      } else {
        setErrors((e) => ({ ...e, phoneNumber: undefined }));
      }
    }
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
    // Build combined phone string for storage
    const phoneCountry = PHONE_COUNTRIES.find((c) => c.code === form.phoneCountryCode);
    const phone = form.phoneNumber
      ? `${phoneCountry?.dialCode ?? ''} ${form.phoneNumber}`
      : '';
    onSave({ ...form, phone });
    onClose();
  }

  const availableDesignations = form.department ? DESIGNATIONS[form.department] ?? [] : [];

  const isValid =
    form.name.trim() !== '' &&
    form.email.trim() !== '' &&
    /\S+@\S+\.\S+/.test(form.email) &&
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

        {/* Body — the only scrollable region */}
        <form id="employee-modal-form" className={styles.body} onSubmit={handleSubmit} noValidate>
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
            <Field label="Phone" error={errors.phoneNumber}>
              <div className={styles.phoneFieldWrap}>
                <PhoneCountryPicker
                  value={form.phoneCountryCode}
                  onChange={handlePhoneCountry}
                />
                <input
                  className={`${styles.phoneNumberInput} ${errors.phoneNumber ? styles.inputError : ''}`}
                  type="tel"
                  placeholder={`${PHONE_COUNTRIES.find(c => c.code === form.phoneCountryCode)?.digits ?? ''} digits`}
                  value={form.phoneNumber}
                  onChange={(e) => handlePhoneNumber(e.target.value)}
                  maxLength={15}
                />
              </div>
            </Field>

            {/* Location */}
            <Field label="Location">
              <div className={styles.locationGroup}>
                <SearchSelect
                  options={COUNTRIES.map((c) => ({ value: c, label: c }))}
                  value={locCountry}
                  onChange={handleLocCountry}
                  placeholder="Select country"
                  searchPlaceholder="Search countries…"
                />
                <SearchSelect
                  options={(STATES_BY_COUNTRY[locCountry] ?? []).map((s) => ({ value: s, label: s }))}
                  value={locState}
                  onChange={handleLocState}
                  placeholder="Select state / region"
                  searchPlaceholder="Search states…"
                  disabled={!locCountry}
                />
              </div>
            </Field>

            {/* Department */}
            <Field label="Department *" error={errors.department}>
              <SearchSelect
                options={[
                  { value: '', label: 'Select department' },
                  ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
                ]}
                value={form.department}
                onChange={(v) => { set('department', v); set('designation', ''); }}
                placeholder="Select department"
                searchPlaceholder="Search departments…"
                error={!!errors.department}
              />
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

            {/* Status */}
            <Field label="Status">
              <div className={styles.radioGroup}>
                {STATUSES.map((s) => {
                  const id      = `modal-status-${s.replace(' ', '-')}`;
                  const checked = form.status === s;
                  return (
                    <label
                      key={s}
                      htmlFor={id}
                      className={`${styles.radioLabel} ${checked ? styles.radioLabelSelected : ''} ${s === 'Active' && checked ? styles.radioLabelSuccess : ''} ${s === 'Inactive' && checked ? styles.radioLabelDanger : ''} ${s === 'On Leave' && checked ? styles.radioLabelWarning : ''}`}
                    >
                      <input
                        type="radio"
                        id={id}
                        className={styles.radioInput}
                        name="modal-status"
                        value={s}
                        checked={checked}
                        onChange={() => set('status', s)}
                      />
                      <span className={`${styles.radioCircle} ${checked ? styles.radioCircleChecked : ''} ${s === 'Active' && checked ? styles.radioCircleSuccess : ''} ${s === 'Inactive' && checked ? styles.radioCircleDanger : ''} ${s === 'On Leave' && checked ? styles.radioCircleWarning : ''}`}>
                        {checked && <span className={styles.radioDot} />}
                      </span>
                      <span>{s}</span>
                    </label>
                  );
                })}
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

        </form>

        {/* Footer — fixed at the bottom of the dialog */}
        <div className={styles.modalFooter}>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            type="submit"
            form="employee-modal-form"
            className={`${styles.saveBtn} ${!isValid ? styles.saveBtnDisabled : ''}`}
            disabled={!isValid}
          >
            {saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
