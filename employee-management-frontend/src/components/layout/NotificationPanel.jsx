import { useEffect, useRef } from 'react';
import { X, Bell, CheckCheck, User, RefreshCw, Building2, ToggleLeft } from 'lucide-react';
import styles from './NotificationPanel.module.css';

const ICON_MAP = {
  employee_added:   User,
  employee_updated: RefreshCw,
  dept_updated:     Building2,
  status_changed:   ToggleLeft,
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function NotificationPanel({ notifications, onMarkRead, onMarkAllRead, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className={styles.panel} ref={ref} role="dialog" aria-label="Notifications">
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Bell size={16} className={styles.headerIcon} />
          <span className={styles.headerTitle}>Notifications</span>
          {unread > 0 && <span className={styles.unreadBadge}>{unread}</span>}
        </div>
        <div className={styles.headerRight}>
          {unread > 0 && (
            <button className={styles.markAllBtn} onClick={onMarkAllRead}>
              <CheckCheck size={14} />
              Mark all read
            </button>
          )}
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close notifications">
            <X size={15} />
          </button>
        </div>
      </div>

      {/* List */}
      <div className={styles.list}>
        {notifications.length === 0 ? (
          <div className={styles.empty}>
            <Bell size={32} className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>No notifications</p>
            <p className={styles.emptyText}>You're all caught up!</p>
          </div>
        ) : (
          notifications.map((n) => {
            const Icon = ICON_MAP[n.type] ?? Bell;
            return (
              <div
                key={n.id}
                className={`${styles.item} ${n.read ? styles.itemRead : styles.itemUnread}`}
                onClick={() => !n.read && onMarkRead(n.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && !n.read && onMarkRead(n.id)}
              >
                <div className={`${styles.iconWrap} ${n.read ? styles.iconRead : styles.iconUnread}`}>
                  <Icon size={15} />
                </div>
                <div className={styles.content}>
                  <div className={styles.titleRow}>
                    <span className={styles.notifTitle}>{n.title}</span>
                    {!n.read && <span className={styles.dot} />}
                  </div>
                  <p className={styles.desc}>{n.description}</p>
                  <span className={styles.time} title={formatDateTime(n.createdAt)}>
                    {timeAgo(n.createdAt)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
