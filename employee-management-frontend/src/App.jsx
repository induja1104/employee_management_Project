import { useState, useCallback } from 'react';
import Sidebar           from './components/layout/Sidebar';
import Topbar            from './components/layout/Topbar';
import Dashboard         from './pages/Dashboard';
import EmployeesPage     from './pages/EmployeesPage';
import DepartmentsPage   from './pages/DepartmentsPage';
import styles            from './App.module.css';

const PAGE_TITLES = {
  dashboard:   'Dashboard',
  employees:   'Employee Management',
  departments: 'Department Management',
};

export default function App() {
  const [activePage,       setActivePage]       = useState('dashboard');
  const [collapsed,        setCollapsed]         = useState(false);
  // Off-canvas navigation drawer (mobile + tablet, ≤1024px only)
  const [mobileNavOpen,    setMobileNavOpen]    = useState(false);
  // 'add' | null — signals EmployeesPage to open the Add Employee modal on mount
  const [empInitialAction, setEmpInitialAction] = useState(null);

  // Central navigation used by sidebar AND Quick Actions
  const navigateTo = useCallback((page, action = null) => {
    setEmpInitialAction(null);        // clear any stale action first
    setMobileNavOpen(false);          // close the drawer after navigating
    setActivePage(page);
    if (action) setEmpInitialAction(action);
  }, []);

  function renderPage() {
    if (activePage === 'dashboard') {
      return <Dashboard onNavigate={navigateTo} />;
    }
    if (activePage === 'employees') {
      return (
        <EmployeesPage
          initialAction={empInitialAction}
          onInitialActionConsumed={() => setEmpInitialAction(null)}
        />
      );
    }
    if (activePage === 'departments') {
      return <DepartmentsPage />;
    }
    return null;
  }

  return (
    <div className={styles.shell}>
      {/* Mobile nav backdrop — tap outside the drawer to close it */}
      {mobileNavOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        activePage={activePage}
        collapsed={collapsed}
        mobileOpen={mobileNavOpen}
        onNavigate={(page) => navigateTo(page)}
        onCloseMobileNav={() => setMobileNavOpen(false)}
      />

      <div className={styles.main}>
        <Topbar
          title={PAGE_TITLES[activePage] ?? 'Dashboard'}
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((c) => !c)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        <div className={styles.content}>
          {renderPage()}
        </div>
      </div>
    </div>
  );
}
