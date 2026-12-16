import { useState, useEffect } from 'react';
import { X, KeyRound, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import styles from './ChangePasswordModal.module.css';

const EMPTY = { current: '', next: '', confirm: '' };

function validate(form) {
  const e = {};
  if (!form.current.trim())         e.current = 'Current password is required.';
  if (!form.next.trim())            e.next    = 'New password is required.';
  else if (form.next.length < 8)    e.next    = 'New password must be at least 8 characters.';
  if (!form.confirm.trim())         e.confirm = 'Please confirm your new password.';
  else if (form.next !== form.confirm) e.confirm = 'Passwords do not match.';
  return e;
}

export default function ChangePasswordModal({ open, onClose }) {
  const [form,    setForm]   = useState(EMPTY);
  const [errors,  setErrors] = useState({});
  const [show,    setShow]   = useState({ current: false, next: false, confirm: false });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open) { setForm(EMPTY); setErrors({}); setShow({ current: false, next: false, confirm: false }); setSuccess(false); }
  }, [open]);

  if (!open) return null;

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }
  function toggleShow(key) { setShow((s) => ({ ...s, [key]: !s[key] })); }

  function handleSubmit(ev) {
    ev.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSuccess(true);
    setForm(EMPTY);
    setTimeout(() => { setSuccess(false); onClose(); }, 1800);
  }

  const FIELDS = [
    { key: 'current', label: 'Current Password',      placeholder: 'Enter current password' },
    { key: 'next',    label: 'New Password',           placeholder: 'Min. 8 characters' },
    { key: 'confirm', label: 'Confirm New Password',   placeholder: 'Re-enter new password' },
  ];

  /* Password strength indicator */
  const strength = (() => {
    const p = form.next;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8)             s++;
    if (/[A-Z]/.test(p))           s++;
    if (/[0-9]/.test(p))           s++;
    if (/[^A-Za-z0-9]/.test(p))    s++;
    return s;
  })();
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'][strength];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><KeyRound size={16} /></div>
            <div>
              <h2 className={styles.title}>Change Password</h2>
              <p className={styles.subtitle}>Keep your account secure with a strong password.</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {/* Body */}
        <form id="change-password-form" className={styles.body} onSubmit={handleSubmit} noValidate>

          {success ? (
            <div className={styles.successState}>
              <div className={styles.successIcon}><ShieldCheck size={40} /></div>
              <p className={styles.successTitle}>Password Updated!</p>
              <p className={styles.successText}>Your password has been changed successfully.</p>
            </div>
          ) : (
            <>
              {FIELDS.map(({ key, label, placeholder }) => (
                <div key={key} className={styles.field}>
                  <label className={styles.fieldLabel}>{label}</label>
                  <div className={styles.inputWrap}>
                    <KeyRound size={14} className={styles.inputIcon} />
                    <input
                      className={`${styles.input} ${errors[key] ? styles.inputErr : ''}`}
                      type={show[key] ? 'text' : 'password'}
                      placeholder={placeholder}
                      value={form[key]}
                      onChange={(e) => set(key, e.target.value)}
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      className={styles.eyeBtn}
                      onClick={() => toggleShow(key)}
                      tabIndex={-1}
                      aria-label={show[key] ? 'Hide' : 'Show'}
                    >
                      {show[key] ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors[key] && <span className={styles.errMsg}>{errors[key]}</span>}

                  {/* Strength bar only on "next" field */}
                  {key === 'next' && form.next && (
                    <div className={styles.strengthWrap}>
                      <div className={styles.strengthBars}>
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className={styles.strengthBar}
                            style={{ background: i <= strength ? strengthColor : 'var(--gray-200)' }}
                          />
                        ))}
                      </div>
                      <span className={styles.strengthLabel} style={{ color: strengthColor }}>
                        {strengthLabel}
                      </span>
                    </div>
                  )}
                </div>
              ))}

              <ul className={styles.hints}>
                <li className={form.next.length >= 8 ? styles.hintMet : ''}>At least 8 characters</li>
                <li className={/[A-Z]/.test(form.next) ? styles.hintMet : ''}>One uppercase letter</li>
                <li className={/[0-9]/.test(form.next) ? styles.hintMet : ''}>One number</li>
                <li className={/[^A-Za-z0-9]/.test(form.next) ? styles.hintMet : ''}>One special character</li>
              </ul>
            </>
          )}
        </form>

        {/* Footer — direct child of .modal so it stays pinned at the dialog bottom */}
        {!success && (
          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.saveBtn} form="change-password-form">Save Password</button>
          </div>
        )}
      </div>
    </div>
  );
}
