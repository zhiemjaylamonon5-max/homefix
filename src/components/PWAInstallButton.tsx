import { useState } from 'react';
import { Download, Smartphone, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onActionDone?: () => void;
}

export function PWAInstallButton({ compact = false, onActionDone }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstall = async () => {
    await install();
    onActionDone?.();
  };

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-90 border border-[var(--hf-accent-border)] rounded-lg transition-opacity whitespace-nowrap shrink-0 cursor-pointer'
            : 'w-full flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-90 border border-[var(--hf-accent-border)] rounded-lg transition-opacity cursor-pointer'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-90 border border-[var(--hf-accent-border)] rounded-lg transition-opacity whitespace-nowrap shrink-0 cursor-pointer'
              : 'w-full flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[var(--hf-accent-text)] bg-[var(--hf-accent-soft)] hover:opacity-90 border border-[var(--hf-accent-border)] rounded-lg transition-opacity cursor-pointer'
          }
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span>Install App</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-card)] p-6 shadow-2xl">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="h-9 w-9 rounded-xl bg-[var(--hf-accent-soft)] text-[var(--hf-accent-text)] flex items-center justify-center shrink-0">
                  <Smartphone className="h-5 w-5" />
                </div>
                <h3 id="ios-install-title" className="font-display text-lg font-bold text-[var(--hf-text)]">
                  Install HomeFix on iPhone
                </h3>
              </div>
              <ol className="space-y-2.5 text-sm text-[var(--hf-text-secondary)] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--hf-accent-text)] mt-0.5">1.</span>
                  <span>
                    Tap the{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--hf-text)]">
                      Share <Share className="h-3.5 w-3.5 text-[var(--hf-accent-text)]" />
                    </span>{' '}
                    button in your Safari toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--hf-accent-text)] mt-0.5">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-[var(--hf-text)]">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--hf-accent-text)] mt-0.5">3.</span>
                  <span>
                    Tap <strong className="text-[var(--hf-text)]">Add</strong> to launch HomeFix like a native app.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => {
                  setShowIOSGuide(false);
                  onActionDone?.();
                }}
                className="mt-5 w-full rounded-xl bg-[var(--hf-accent)] hover:bg-[var(--hf-accent-hover)] py-2.5 text-sm font-semibold text-[var(--hf-accent-ink)] transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
