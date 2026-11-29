import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { CURRENCIES } from '../utils/constants';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { settings, updateSettings, refreshData } = useFinance();
  const { currentUser, updateCurrentUser } = useAuth();

  const [fullName, setFullName] = useState(() => currentUser?.fullName || settings.fullName);
  const [email, setEmail] = useState(() => currentUser?.email || settings.email);
  const [role, setRole] = useState(settings.role || 'Product Designer');
  const [errors, setErrors] = useState({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  useEffect(() => {
    if (currentUser?.fullName) setFullName(currentUser.fullName);
    else if (settings.fullName) setFullName(settings.fullName);

    if (currentUser?.email) setEmail(currentUser.email);
    else if (settings.email) setEmail(settings.email);

    if (settings.role) setRole(settings.role);
  }, [currentUser?.fullName, currentUser?.email, settings.fullName, settings.email, settings.role]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name is required';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    updateSettings({
      fullName: fullName.trim(),
      email: email.trim(),
      role: role.trim() || 'Account holder',
    });

    updateCurrentUser({
      fullName: fullName.trim(),
      email: email.trim(),
    });

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleReset = () => {
    resetDemoData();
    setResetDialogOpen(false);
  };

  return (
    <div className="page-enter flex flex-col gap-6 max-w-4xl">
      {/* Header */}
      <section className="border-b border-[var(--border-hairline)] pb-5">
        <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          <span className="font-mono-num">Local storage persistence</span>
        </div>
        <h2 className="mt-1.5 text-[24px] leading-[1.2] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
          Settings
        </h2>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Manage your profile details, display currency, and workspace appearance.
        </p>
      </section>

      {/* Profile Information */}
      <section className="surface-card p-6">
        <h3 className="text-[15px] font-medium text-[var(--text-primary)]">Profile information</h3>
        <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
          Shown across your personal ledger header and account summary.
        </p>

        <form onSubmit={handleProfileSave} noValidate className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]"
              >
                Full name
              </label>
              <input
                id="settings-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="control-input h-10 w-full px-3 text-[14px]"
              />
              {errors.fullName && (
                <p className="mt-1 text-[12px] text-[var(--negative)]">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]"
              >
                Email address
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="control-input h-10 w-full px-3 text-[14px]"
              />
              {errors.email && (
                <p className="mt-1 text-[12px] text-[var(--negative)]">{errors.email}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="settings-role"
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]"
              >
                Title or role
              </label>
              <input
                id="settings-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="control-input h-10 w-full px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <span className="text-[13px] text-[var(--positive)]">
              {savedNotice ? 'Profile saved to local ledger' : ''}
            </span>
            <button type="submit" className="btn-primary focus-ring h-9 px-4 text-[13px]">
              Save profile
            </button>
          </div>
        </form>
      </section>

      {/* Currency & Theme Preferences */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="surface-card p-6">
          <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
            Currency preference
          </h3>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Applied immediately to all balances, charts, and budgets.
          </p>

          <div className="mt-4">
            <label
              htmlFor="settings-currency"
              className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]"
            >
              Display currency
            </label>
            <select
              id="settings-currency"
              value={settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value })}
              className="control-input h-10 w-full px-3 text-[14px]"
            >
              {CURRENCIES.map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.code} ({curr.symbol}) — {curr.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="surface-card p-6">
          <h3 className="text-[15px] font-medium text-[var(--text-primary)]">Theme preference</h3>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Choose between warm paper light or dark navy slate.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { id: 'light', label: 'Warm Paper', desc: 'Light surface' },
              { id: 'dark', label: 'Navy Slate', desc: 'Dark surface' },
            ].map((option) => {
              const active = settings.theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => updateSettings({ theme: option.id })}
                  className={`focus-ring flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="text-[13px] font-medium text-[var(--text-primary)]">
                    {option.label}
                  </span>
                  <span className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                    {option.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Backend Sync */}
      <section className="surface-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
            Synchronize with backend
          </h3>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Refresh live transactions, category allocations, and monthly trends directly from the Spring Boot server.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refreshData()}
          className="btn-secondary focus-ring inline-flex h-9 shrink-0 items-center gap-2 px-4 text-[13px]"
        >
          <RotateCcw size={15} strokeWidth={1.5} />
          <span>Sync from server</span>
        </button>
      </section>
    </div>
  );
}
