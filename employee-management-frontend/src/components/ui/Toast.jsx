import { useEffect, useRef } from 'react';
import { Power, PowerOff } from 'lucide-react';
import styles from './Toast.module.css';

/**
 * Self-dismissing toast notification shown at the bottom-centre of the screen.
 *
 * @param {{ message: string, type: 'activate'|'deactivate'|'info', visible: boolean, onHide: () => void }} props
 *   - message  — text to display
 *   - type     — controls the icon and accent colour
 *   - visible  — controlled by the parent; triggers auto-dismiss timer on each
 *                transition to true
 *   - onHide   — called after the auto-dismiss delay so the parent can reset state
 */
export default function Toast({ message, type = 'info', visible, onHide }) {
  const timerRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onHide?.();
    }, 3000);
    return () => clearTimeout(timerRef.current);
  }, [visible, message, onHide]);

  const icon = type === 'activate'
    ? <span className={styles.iconActivate}><Power size={15} /></span>
    : type === 'deactivate'
    ? <span className={styles.iconDeactivate}><PowerOff size={15} /></span>
    : null;

  return (
    <div
      className={`${styles.wrap} ${visible ? '' : styles.hidden}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {icon}
      {message}
    </div>
  );
}
