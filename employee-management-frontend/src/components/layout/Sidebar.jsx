import {
  LayoutDashboard,
  Users,
  Building2,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { key: 'dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { key: 'employees',   label: 'Employees',   icon: Users },
  { key: 'departments', label: 'Departments', icon: Building2 },
];

export default function Sidebar({ activePage, collapsed, mobileOpen, onNavigate, onCloseMobileNav }) {
  const handleNav = (page) => {
    if (onCloseMobileNav) onCloseMobileNav();
    onNavigate(page);
  };

  return (
    <aside
      className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${mobileOpen ? styles.sidebarMobileOpen : ''}`}
    >
      {/* Brand */}
      <div className={styles.brand}>
        <div className={styles.brandIcon}>
          <Users size={20} color="#fff" />
        </div>
        {!collapsed && (
          <div className={styles.brandText}>
            <span className={styles.brandName}>EmpManager</span>
            <span className={styles.brandTagline}>Admin Portal</span>
          </div>
        )}
        {/* Close button — mobile drawer only */}
        <button
          className={styles.mobileCloseBtn}
          onClick={onCloseMobileNav}
          aria-label="Close navigation"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <li key={key}>
              <button
                className={`${styles.navItem} ${activePage === key ? styles.active : ''}`}
                onClick={() => handleNav(key)}
                title={collapsed ? label : undefined}
              >
                <Icon size={18} className={styles.navIcon} />
                {!collapsed && <span className={styles.navLabel}>{label}</span>}
                {!collapsed && activePage === key && (
                  <ChevronRight size={14} className={styles.navChevron} />
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className={styles.sidebarFooter}>
        <button
          className={`${styles.navItem} ${styles.logout}`}
          title={collapsed ? 'Logout' : undefined}
          onClick={onCloseMobileNav}
        >
          <LogOut size={18} className={styles.navIcon} />
          {!collapsed && <span className={styles.navLabel}>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
