import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Building2,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import styles from './Sidebar.module.css';

// Lightweight channel between Topbar's hamburger and this drawer, used when the
// shell does not control the drawer through props (e.g. mobile wiring only).
export const TOGGLE_MOBILE_NAV_EVENT = 'ems:toggle-mobile-nav';
export const CLOSE_MOBILE_NAV_EVENT  = 'ems:close-mobile-nav';

const NAV_ITEMS = [
  { key: 'dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { key: 'employees',   label: 'Employees',   icon: Users },
  { key: 'departments', label: 'Departments', icon: Building2 },
];

export default function Sidebar({
  activePage,
  collapsed,
  onNavigate,
  mobileOpen,
  onMobileClose,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const controlled  = typeof mobileOpen === 'boolean';
  const drawerOpen  = controlled ? mobileOpen : internalOpen;

  function closeDrawer() {
    if (onMobileClose) onMobileClose();
    setInternalOpen(false);
    window.dispatchEvent(new CustomEvent(CLOSE_MOBILE_NAV_EVENT));
  }

  // Uncontrolled mode: react to the Topbar hamburger toggle.
  useEffect(() => {
    if (controlled) return undefined;
    function handleToggle() { setInternalOpen((o) => !o); }
    function handleClose()  { setInternalOpen(false); }
    window.addEventListener(TOGGLE_MOBILE_NAV_EVENT, handleToggle);
    window.addEventListener(CLOSE_MOBILE_NAV_EVENT,  handleClose);
    return () => {
      window.removeEventListener(TOGGLE_MOBILE_NAV_EVENT, handleToggle);
      window.removeEventListener(CLOSE_MOBILE_NAV_EVENT,  handleClose);
    };
  }, [controlled]);

  // Close the drawer with Escape while it is open.
  useEffect(() => {
    if (!drawerOpen) return undefined;
    function handleKey(e) {
      if (e.key === 'Escape') closeDrawer();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen, onMobileClose]);

  function handleNavigate(key) {
    if (onNavigate) onNavigate(key);
    // On mobile the sidebar is an off-canvas drawer: close it after navigating.
    if (drawerOpen) closeDrawer();
  }

  return (
    <>
      {/* Backdrop shown only below 768px while the drawer is open */}
      {drawerOpen && (
        <div
          className={styles.backdrop}
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          styles.sidebar,
          collapsed ? styles.collapsed : '',
          drawerOpen ? styles.mobileOpen : '',
        ].filter(Boolean).join(' ')}
      >
        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <Users size={20} color="#fff" />
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>EmpManager</span>
            <span className={styles.brandTagline}>Admin Portal</span>
          </div>
        </div>

        {/* Nav */}
        <nav className={styles.nav}>
          <ul className={styles.navList}>
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
              <li key={key}>
                <button
                  className={`${styles.navItem} ${activePage === key ? styles.active : ''}`}
                  onClick={() => handleNavigate(key)}
                  title={label}
                >
                  <Icon size={18} className={styles.navIcon} />
                  <span className={styles.navLabel}>{label}</span>
                  {activePage === key && (
                    <ChevronRight size={14} className={styles.navChevron} />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout */}
        <div className={styles.sidebarFooter}>
          <button className={`${styles.navItem} ${styles.logout}`} title="Logout">
            <LogOut size={18} className={styles.navIcon} />
            <span className={styles.navLabel}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
