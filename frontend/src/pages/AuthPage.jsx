import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, AlertCircle, ArrowRight, Check } from 'lucide-react';

export default function AuthPage() {
  const { login, register, authError, setAuthError } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const fillDemoCredentials = () => {
    setIsRegister(false);
    setEmail('demo@spendwise.local');
    setPassword('demo123');
    setAuthError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (isRegister) {
        await register(fullName, email, password);
      } else {
        await login(email, password);
      }
    } catch {
      // Handled via context
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-page)] px-4 py-12">
      <div className="w-full max-w-[420px]">
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center gap-2 mb-3">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="2" y="3" width="20" height="18" rx="4" fill="var(--text-primary)" />
              <path
                d="M7 9.5H17M7 14.5H13"
                stroke="var(--bg-card)"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <circle cx="16.5" cy="14.5" r="2" fill="var(--accent)" />
            </svg>
            <span className="text-[22px] font-semibold tracking-tight text-[var(--text-primary)]">
              SpendWise
            </span>
          </div>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Personal finance with precision and clarity.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
          <div className="flex border-b border-[var(--border-hairline)] pb-4 mb-6">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setAuthError(null);
              }}
              className={`flex-1 pb-2 text-[14px] font-medium transition-colors border-b-2 -mb-[17px] ${
                !isRegister
                  ? 'border-[var(--accent)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setAuthError(null);
              }}
              className={`flex-1 pb-2 text-[14px] font-medium transition-colors border-b-2 -mb-[17px] ${
                isRegister
                  ? 'border-[var(--accent)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-[var(--negative)]/30 bg-[var(--negative-soft)] p-3 text-[13px] text-[var(--negative)]"
            >
              <AlertCircle size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="control-input w-full px-3 py-2 text-[13px]"
                />
              </div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="control-input w-full px-3 py-2 text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="control-input w-full px-3 py-2 text-[13px]"
              />
              {isRegister && (
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">Minimum 6 characters</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full h-10 mt-2 flex items-center justify-center gap-2 text-[13px] font-medium rounded-lg disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Please wait...</span>
              ) : isRegister ? (
                <>
                  <UserPlus size={16} strokeWidth={1.5} />
                  <span>Register & Continue</span>
                </>
              ) : (
                <>
                  <LogIn size={16} strokeWidth={1.5} />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Seed demo quick-switch */}
          <div className="mt-6 border-t border-[var(--border-hairline)] pt-4 text-center">
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="text-[12px] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1.5"
            >
              <span>Use Demo Account (demo@spendwise.local)</span>
              <ArrowRight size={12} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-[11px] text-[var(--text-muted)]">
          Multi-tenant data isolation • Powered by Spring Boot & PostgreSQL
        </div>
      </div>
    </div>
  );
}
