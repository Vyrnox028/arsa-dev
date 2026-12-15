import React from 'react';
import { RotateCcw, X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { UndoToastItem } from '../../types';

export interface ToastProps {
  item: UndoToastItem;
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ item, onDismiss }) => {
  const Icon =
    item.variant === 'danger' || item.variant === 'warning'
      ? AlertTriangle
      : item.variant === 'success'
      ? CheckCircle2
      : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="arsa-card px-4 py-3 flex items-center gap-3 shadow-2xl border-[var(--border-hover)] min-w-[260px] max-w-md"
    >
      <Icon className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" />
      <p className="text-xs font-semibold text-[var(--text-primary)] flex-1">
        {item.message}
      </p>
      {item.onUndo && (
        <button
          type="button"
          onClick={() => {
            item.onUndo?.();
            onDismiss(item.id);
          }}
          className="px-2.5 py-1 rounded-[var(--radius-control)] bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{item.undoLabel || 'Undo'}</span>
        </button>
      )}
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
