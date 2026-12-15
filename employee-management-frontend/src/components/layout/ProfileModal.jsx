import { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Briefcase, Camera, Pencil } from 'lucide-react';
import styles from './ProfileModal.module.css';

export default function ProfileModal({ open, profile, onClose, onSave }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({ ...profile });
  const [saved, setSaved]     = useState(false);

  useEffect(() => {
    if (open) { setForm({ ...profile }); setEditing(false); setSaved(false); }
  }, [open, profile]);

  if (!open) return null;

  const initials = profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })); }

  function handleSave() {
    onSave(form);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function handleCancel() {
    setForm({ ...profile });
    setEditing(false);
  }

  const FIELDS = [
    { key: 'name',     icon: User,     label: 'Full Name',      type: 'text',  placeholder: 'e.g. Admin User' },
    { key: 'email',    icon: Mail,     label: 'Email Address',  type: 'email', placeholder: 'e.g. admin@company.com' },
    { key: 'phone',    icon: Phone,    label: 'Phone Number',   type: 'tel',   placeholder: 'e.g. +1 (555) 000-0000' },
    { key: 'jobTitle', icon: Briefcase,label: 'Job Title',      type: 'text',  placeholder: 'e.g. Super Admin' },
  ];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}><User size={16} /></div>
            <div>
              <h2 className={styles.title}>{editing ? 'Edit Profile' : 'My Profile'}</h2>
              <p className={styles.subtitle}>
                {editing ? 'Update your personal information.' : 'Your account details and preferences.'}
              </p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Avatar */}
          <div className={styles.avatarSection}>
            <div className={styles.avatarWrap}>
              <div className={styles.avatar}>{initials}</div>
              {editing && (
                <button className={styles.changePhoto} title="Change photo">
                  <Camera size={14} />
                </button>
              )}
            </div>
            <div className={styles.avatarInfo}>
              <div className={styles.avatarName}>{profile.name}</div>
              <div className={styles.avatarRole}>{profile.jobTitle}</div>
            </div>
          </div>

          {/* Fields */}
          <div className={styles.fields}>
            {FIELDS.map(({ key, icon: Icon, label, type, placeholder }) => (
              <div key={key} className={styles.field}>
                <label className={styles.fieldLabel}>{label}</label>
                <div className={styles.inputWrap}>
                  <Icon size={14} className={styles.inputIcon} />
                  {editing ? (
                    <input
                      className={styles.input}
                      type={type}
                      value={form[key] || ''}
                      placeholder={placeholder}
                      onChange={(e) => set(key, e.target.value)}
                    />
                  ) : (
                    <div className={styles.readonlyValue}>{profile[key] || '—'}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {saved && (
            <div className={styles.savedMsg}>✓ Profile updated successfully.</div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          {editing ? (
            <>
              <button className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
              <button className={styles.saveBtn}   onClick={handleSave}>Save Changes</button>
            </>
          ) : (
            <button className={styles.editBtn} onClick={() => setEditing(true)}>
              <Pencil size={15} />
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
