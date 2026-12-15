import { useEffect, useRef } from 'react';
import { User, KeyRound, LogOut, ChevronRight } from 'lucide-react';
import styles from './ProfileDropdown.module.css';

const MENU_ITEMS = [
  { key: 'profile',  icon: User,     label: 'My Profile',       desc: 'View and edit your details' },
  { key: 'password', icon: KeyRound, label: 'Change Password',  desc: 'Update your password' },
  { key: 'logout',   icon: LogOut,   label: 'Logout',           desc: 'Sign out of your account', danger: true },
];

export default function ProfileDropdown({ profile, onAction, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const initials = profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className={styles.dropdown} ref={ref} role="menu">
      {/* Profile card */}
      <div className={styles.profileCard}>
        <div className={styles.avatar}>{initials}</div>
        <div className={styles.info}>
          <span className={styles.name}>{profile.name}</span>
          <span className={styles.email}>{profile.email}</span>
          <span className={styles.role}>{profile.jobTitle}</span>
        </div>
      </div>

      <div className={styles.divider} />

      {/* Menu items */}
      <div className={styles.menu}>
        {MENU_ITEMS.map(({ key, icon: Icon, label, desc, danger }) => (
          <button
            key={key}
            className={`${styles.menuItem} ${danger ? styles.menuItemDanger : ''}`}
            onClick={() => { onAction(key); onClose(); }}
            role="menuitem"
          >
            <div className={`${styles.menuIcon} ${danger ? styles.menuIconDanger : ''}`}>
              <Icon size={16} />
            </div>
            <div className={styles.menuText}>
              <span className={styles.menuLabel}>{label}</span>
              <span className={styles.menuDesc}>{desc}</span>
            </div>
            <ChevronRight size={14} className={styles.menuArrow} />
          </button>
        ))}
      </div>
    </div>
  );
}
