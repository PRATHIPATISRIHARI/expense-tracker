import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import useBackendHealth from '../../hooks/useBackendHealth';

/**
 * Wraps the entire app. While the Render Free backend is cold-starting,
 * shows a professional loading screen and prevents any child component
 * (AuthContext, FinanceContext, pages) from firing API requests.
 */
export default function ConnectionGate({ children }) {
  const { status, attempt, retry } = useBackendHealth();

  /* ── Backend is reachable → render the app ── */
  if (status === 'ready') {
    return <>{children}</>;
  }

  /* ── Still checking / failed ── */
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="w-full max-w-sm text-center">
        {/* Logo / wordmark */}
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          SpendWise
        </h1>

        {status === 'checking' && (
          <>
            <Loader2
              size={40}
              className="mx-auto mb-4 animate-spin text-[var(--accent)]"
            />
            <p className="text-[15px] font-medium text-[var(--text-primary)]">
              Waking up SpendWise server&hellip;
            </p>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              The server may take up to 60 seconds to start.
            </p>
            <p className="mt-3 text-[12px] text-[var(--text-muted)]">
              Attempt {attempt} of 8
            </p>

            {/* Subtle progress bar */}
            <div className="mx-auto mt-4 h-1 w-48 overflow-hidden rounded-full bg-[var(--border-default)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-700 ease-out"
                style={{ width: `${Math.min((attempt / 8) * 100, 100)}%` }}
              />
            </div>
          </>
        )}

        {status === 'failed' && (
          <>
            <WifiOff
              size={40}
              className="mx-auto mb-4 text-[var(--negative)]"
            />
            <p className="text-[15px] font-medium text-[var(--negative)]">
              Unable to reach the SpendWise server
            </p>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              The backend may still be starting up, or your internet connection
              may be offline. Please try again.
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-[13px] font-medium text-white shadow-sm transition-colors hover:brightness-110 active:scale-[0.97]"
            >
              <RefreshCw size={14} />
              Retry connection
            </button>
          </>
        )}
      </div>
    </div>
  );
}
