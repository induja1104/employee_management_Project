import { CheckCircle, X } from 'lucide-react';
import styles from './ConfirmDialog.module.css';

/**
 * variant: 'danger' (default) — red icon + red confirm button
 *          'success'          — green icon + green confirm button, no icon shown for activate
 */
export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm',
  variant = 'danger',
  onConfirm, onCancel,
}) {
  if (!open) return null;

  const isSuccess = variant === 'success';

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">

        <button className={styles.close} onClick={onCancel} aria-label="Close">
          <X size={16} />
        </button>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.message}>{message}</p>
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
          <button
            className={isSuccess ? styles.confirmBtnSuccess : styles.confirmBtn}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
