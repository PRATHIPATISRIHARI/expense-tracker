import { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  Menu,
  Plus,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatMonthLabel } from '../../utils/formatters';

const PRIMARY_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'budgets', label: 'Budgets', icon: Wallet },
];

const SECONDARY_NAV = [{ id: 'settings', label: 'Settings', icon: Settings }];

function BrandMark() {
  return (
    <div className="flex items-center gap-2">
      <svg
        width="22"
        height="22"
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
      <span className="text-[16px] font-medium text-[var(--text-primary)]">
        SpendWise
      </span>
    </div>
  );
}

export default function AppShell({
  activePage,
  onNavigate,
  onNewTransaction,
  pageTitle,
  showMonthSelector = true,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings, selectedMonth, setSelectedMonth, availableMonths } = useFinance();

  const handleSelectNav = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
  };

  const renderNavRow = (item) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelectNav(item.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`focus-ring flex h-9 w-full items-center gap-2 rounded-lg px-2 text-[14px] transition-colors ${
          isActive
            ? 'border border-[var(--border-hairline)] bg-[var(--bg-card)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-card)]'
            : 'border border-transparent font-normal text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
        }`}
      >
        <span className="flex w-4 shrink-0 items-center justify-center">
          <Icon
            size={16}
            strokeWidth={1.5}
            className={isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}
          />
        </span>
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex h-10 items-center justify-between px-2">
          <BrandMark />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)] lg:hidden"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-6">
          <div className="mb-2 px-2.5 text-[12px] font-normal text-[var(--text-muted)]">
            Workspace
          </div>
          <nav aria-label="Primary navigation" className="flex flex-col gap-1">
            {PRIMARY_NAV.map(renderNavRow)}
          </nav>
        </div>

        <div className="mt-6">
          <div className="mb-2 px-2.5 text-[12px] font-normal text-[var(--text-muted)]">
            Account
          </div>
          <nav aria-label="Account navigation" className="flex flex-col gap-1">
            {SECONDARY_NAV.map(renderNavRow)}
          </nav>
        </div>
      </div>

      <div className="border-t border-[var(--border-hairline)] pt-4">
        <div className="flex items-center justify-between px-2">
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium text-[var(--text-primary)]">
              {settings.fullName}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span className="font-mono-num">{settings.currency} ledger</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen max-w-full overflow-x-clip bg-[var(--bg-page)] text-[var(--text-primary)] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[240px] shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)] lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-[260px] border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 max-w-full flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] lg:hidden"
            >
              <Menu size={16} strokeWidth={1.5} />
            </button>
            <h1 className="truncate text-[16px] font-medium text-[var(--text-primary)]">{pageTitle}</h1>
          </div>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {showMonthSelector && (
              <select
                aria-label="Select reporting month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="control-input h-9 max-w-[148px] px-3 text-[13px] font-medium text-[var(--text-primary)] sm:max-w-none"
              >
                {availableMonths.map((monthKey) => (
                  <option key={monthKey} value={monthKey}>
                    {formatMonthLabel(monthKey)}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={onNewTransaction}
              className="btn-primary focus-ring inline-flex h-9 shrink-0 items-center gap-2 px-4 text-[13px]"
            >
              <Plus size={16} strokeWidth={1.5} />
              <span className="hidden sm:inline">Add transaction</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
