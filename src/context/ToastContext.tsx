import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismiss = (id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((toast) => {
          const styles =
            toast.variant === 'success'
              ? 'bg-[var(--hf-card)] border-[var(--hf-accent)] text-[var(--hf-text)]'
              : toast.variant === 'error'
              ? 'bg-[var(--hf-card)] border-[#DC2626] dark:border-red-500 text-[var(--hf-text)]'
              : 'bg-[var(--hf-card)] border-[var(--hf-border)] text-[var(--hf-text)]';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-lg border p-3.5 shadow-md ${styles}`}
            >
              {toast.variant === 'success' && (
                <CheckCircle2 className="h-5 w-5 text-[var(--hf-accent-text)] shrink-0 mt-0.5" />
              )}
              {toast.variant === 'error' && (
                <AlertCircle className="h-5 w-5 text-[#DC2626] dark:text-red-400 shrink-0 mt-0.5" />
              )}
              {toast.variant === 'info' && (
                <Info className="h-5 w-5 text-[var(--hf-accent-text)] shrink-0 mt-0.5" />
              )}
              <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="text-[var(--hf-text-muted)] hover:text-[var(--hf-text)] p-0.5 cursor-pointer"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside a ToastProvider');
  }
  return ctx;
}
