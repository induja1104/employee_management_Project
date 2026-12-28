import {
  PanelLeftClose, PanelLeftOpen, Menu,
} from 'lucide-react';
import styles from './Topbar.module.css';

// ─── Topbar ───────────────────────────────────────────────────────────────────
export default function Topbar({ title, collapsed, onToggleSidebar, onOpenMobileNav }) {
  return (
    <>
      <header className={styles.topbar}>
        <div className={styles.left}>
          {/* Mobile hamburger — drawer toggle (hidden ≥768px) */}
          <button
            className={`${styles.collapseBtn} ${styles.mobileOnly}`}
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          {/* Desktop sidebar collapse toggle (hidden <768px) */}
          <button
            className={`${styles.collapseBtn} ${styles.desktopOnly}`}
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          </button>
          <div className={styles.titleBlock}>
            <h1 className={styles.pageTitle}>{title}</h1>
            <p className={styles.breadcrumb}>Home &rsaquo; {title}</p>
          </div>
        </div>

        <div className={styles.right} />
      </header>
    </>
  );
}
