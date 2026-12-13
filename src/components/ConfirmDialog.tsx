import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-[var(--hf-card)] rounded-2xl border border-[var(--hf-border)] max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-start gap-3.5">
          <div
            className={`p-2.5 rounded-xl shrink-0 ${
              danger
                ? 'bg-red-50 text-[#DC2626] dark:bg-red-950/50 dark:text-red-400'
                : 'bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)]'
            }`}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 id="confirm-dialog-title" className="font-display text-lg font-bold text-[var(--hf-text)]">
              {title}
            </h3>
            <p className="mt-1.5 text-sm text-[var(--hf-text-secondary)] leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-[var(--hf-text-secondary)] bg-[var(--hf-surface-muted)] hover:opacity-90 rounded-lg transition-opacity cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
              danger
                ? 'bg-[#DC2626] hover:bg-red-700'
                : 'bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] text-[var(--hf-accent-ink)]'
            }`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
