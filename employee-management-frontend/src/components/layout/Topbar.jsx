import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Bell, PanelLeftClose, PanelLeftOpen, ChevronDown, Menu,
  AlertTriangle, X, LogOut,
} from 'lucide-react';
import NotificationPanel  from './NotificationPanel';
import ProfileDropdown    from './ProfileDropdown';
import ProfileModal       from './ProfileModal';
import ChangePasswordModal from './ChangePasswordModal';
import { CLOSE_MOBILE_NAV_EVENT, TOGGLE_MOBILE_NAV_EVENT } from './Sidebar';
import styles from './Topbar.module.css';

// ─── Sample notifications ─────────────────────────────────────────────────────
const INITIAL_NOTIFICATIONS = [
  {
    id: 1, type: 'employee_added',
    title:       'New Employee Added',
    description: 'James Anderson has been added to the Engineering department.',
    createdAt:   new Date(Date.now() - 5  * 60000).toISOString(),
    read: false,
  },
  {
    id: 2, type: 'employee_updated',
    title:       'Employee Updated',
    description: 'Priya Sharma\'s profile information has been updated.',
    createdAt:   new Date(Date.now() - 42 * 60000).toISOString(),
    read: false,
  },
  {
    id: 3, type: 'dept_updated',
    title:       'Department Updated',
    description: 'The Finance department details have been modified.',
    createdAt:   new Date(Date.now() - 2  * 3600000).toISOString(),
    read: false,
  },
  {
    id: 4, type: 'status_changed',
    title:       'Employee Status Changed',
    description: 'Sofia Martinez\'s status has been changed to Inactive.',
    createdAt:   new Date(Date.now() - 5  * 3600000).toISOString(),
    read: true,
  },
  {
    id: 5, type: 'employee_added',
    title:       'New Employee Added',
    description: 'Ethan Davis has joined the Engineering team as an Intern.',
    createdAt:   new Date(Date.now() - 24 * 3600000).toISOString(),
    read: true,
  },
];

// ─── Sample admin profile ─────────────────────────────────────────────────────
const INITIAL_PROFILE = {
  name:     'Admin User',
  email:    'admin@company.com',
  phone:    '+1 (555) 000-0000',
  jobTitle: 'Super Admin',
};

// ─── Logout confirmation dialog ───────────────────────────────────────────────
function LogoutDialog({ open, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className={styles.dlgOverlay} onClick={onCancel}>
      <div className={styles.dlg} onClick={(e) => e.stopPropagation()} role="alertdialog">
        <div className={styles.dlgIconWrap}><LogOut size={22} /></div>
        <button className={styles.dlgClose} onClick={onCancel} aria-label="Close"><X size={15} /></button>
        <h2 className={styles.dlgTitle}>Confirm Logout</h2>
        <p  className={styles.dlgMsg}>Are you sure you want to log out of your account?</p>
        <div className={styles.dlgActions}>
          <button className={styles.dlgCancel} onClick={onCancel}>Cancel</button>
          <button className={styles.dlgLogout} onClick={onConfirm}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Topbar ───────────────────────────────────────────────────────────────────
export default function Topbar({ title, collapsed, onToggleSidebar, mobileNavOpen }) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [profile,       setProfile]       = useState(INITIAL_PROFILE);
  const [internalNavOpen, setInternalNavOpen] = useState(false);

  // which panel is open
  const [notifOpen,    setNotifOpen]    = useState(false);
  const [profileOpen,  setProfileOpen]  = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [pwdModal,     setPwdModal]     = useState(false);
  const [logoutDlg,    setLogoutDlg]    = useState(false);

  // anchor refs so dropdowns know where to anchor
  const notifRef   = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const initials    = profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  // ── Handlers ──────────────────────────────────────────────────────────────
  const toggleNotif = useCallback(() => {
    setNotifOpen((o) => !o);
    setProfileOpen(false);
  }, []);

  const toggleProfile = useCallback(() => {
    setProfileOpen((o) => !o);
    setNotifOpen(false);
  }, []);

  // ── Sidebar toggle: desktop rail + mobile drawer ─────────────────────────
  const navControlled = typeof mobileNavOpen === 'boolean';
  const navOpen       = navControlled ? mobileNavOpen : internalNavOpen;

  // Keep the hamburger icon in sync when the drawer closes itself
  // (backdrop tap, nav selection, Escape key).
  useEffect(() => {
    if (navControlled) return undefined;
    function handleClose() { setInternalNavOpen(false); }
    window.addEventListener(CLOSE_MOBILE_NAV_EVENT, handleClose);
    return () => window.removeEventListener(CLOSE_MOBILE_NAV_EVENT, handleClose);
  }, [navControlled]);

  function handleToggleNav() {
    // Existing behavior first: let the shell collapse/expand the sidebar rail.
    if (onToggleSidebar) onToggleSidebar();
    if (navControlled) return;
    // Uncontrolled mobile wiring: notify the Sidebar drawer.
    setInternalNavOpen((o) => !o);
    window.dispatchEvent(new CustomEvent(TOGGLE_MOBILE_NAV_EVENT));
  }

  function handleMarkRead(id) {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function handleProfileAction(action) {
    if (action === 'profile')  { setProfileModal(true);  return; }
    if (action === 'password') { setPwdModal(true);      return; }
    if (action === 'logout')   { setLogoutDlg(true);     return; }
  }

  function handleLogoutConfirm() {
    // Frontend-only: reset state to simulate a session end
    setNotifications(INITIAL_NOTIFICATIONS);
    setProfile(INITIAL_PROFILE);
    setLogoutDlg(false);
    // In a real app this would redirect to /login
    alert('You have been logged out. (Frontend simulation — no auth backend)');
  }

  return (
    <>
      <header className={styles.topbar}>
        <div className={styles.left}>
          <button
            className={styles.collapseBtn}
            onClick={handleToggleNav}
            aria-label="Toggle navigation menu"
            aria-expanded={navOpen}
          >
            {/* Desktop/tablet: expand-collapse rail icon */}
            <span className={styles.iconDesktop}>
              {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </span>
            {/* Mobile: hamburger / close for the off-canvas drawer */}
            <span className={styles.iconMobile}>
              {navOpen ? <X size={20} /> : <Menu size={20} />}
            </span>
          </button>
          <div className={styles.titleWrap}>
            <h1 className={styles.pageTitle}>{title}</h1>
            <p className={styles.breadcrumb}>Home &rsaquo; {title}</p>
          </div>
        </div>

        <div className={styles.right}>

          {/* ── Notification bell ── */}
          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              className={styles.iconBtn}
              onClick={toggleNotif}
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>
            {notifOpen && (
              <NotificationPanel
                notifications={notifications}
                onMarkRead={handleMarkRead}
                onMarkAllRead={handleMarkAllRead}
                onClose={() => setNotifOpen(false)}
              />
            )}
          </div>

          <span className={styles.divider} />

          {/* ── Admin profile ── */}
          <div ref={profileRef} style={{ position: 'relative' }}>
            <button
              className={styles.profile}
              onClick={toggleProfile}
              aria-label="Admin profile"
              aria-expanded={profileOpen}
            >
              <div className={styles.avatar}>{initials}</div>
              <div className={styles.profileInfo}>
                <span className={styles.profileName}>{profile.name}</span>
                <span className={styles.profileRole}>{profile.jobTitle}</span>
              </div>
              <ChevronDown size={14} className={styles.profileChevron} />
            </button>
            {profileOpen && (
              <ProfileDropdown
                profile={profile}
                onAction={handleProfileAction}
                onClose={() => setProfileOpen(false)}
              />
            )}
          </div>

        </div>
      </header>

      {/* ── Modals / dialogs rendered outside the header ── */}
      <ProfileModal
        open={profileModal}
        profile={profile}
        onClose={() => setProfileModal(false)}
        onSave={(updated) => setProfile(updated)}
      />

      <ChangePasswordModal
        open={pwdModal}
        onClose={() => setPwdModal(false)}
      />

      <LogoutDialog
        open={logoutDlg}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutDlg(false)}
      />
    </>
  );
}
