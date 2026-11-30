import { useEffect, useState } from 'react';
import ConnectionGate from './components/common/ConnectionGate';
import AppShell from './components/layout/AppShell';
import TransactionModal from './components/ExpenseForm';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import AnalyticsPage from './pages/AnalyticsPage';
import BudgetsPage from './pages/BudgetsPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import TransactionsPage from './pages/TransactionsPage';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  transactions: 'Transactions',
  analytics: 'Analytics',
  budgets: 'Budgets',
  settings: 'Settings',
};

function SpendWiseApp() {
  const { isAuthenticated, isInitializing, currentUser } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  // Reset to dashboard on login switch
  useEffect(() => {
    if (isAuthenticated) {
      setActivePage('dashboard');
    }
  }, [currentUser?.id, isAuthenticated]);

  const { addTransaction, updateTransaction, error, refreshData } = useFinance();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] text-[var(--text-muted)]">
        <Loader2 size={24} className="animate-spin text-[var(--accent)]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  const openNewModal = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTx(null);
  };

  const handleSaveTransaction = async (payload) => {
    try {
      if (editingTx?.id) {
        await updateTransaction(editingTx.id, payload);
      } else {
        await addTransaction(payload);
      }
      closeModal();
    } catch {
      // Error message is stored and presented cleanly via context
    }
  };

  return (
    <>
      <AppShell
        activePage={activePage}
        onNavigate={setActivePage}
        onNewTransaction={openNewModal}
        pageTitle={PAGE_TITLES[activePage] || 'Dashboard'}
        showMonthSelector={activePage !== 'transactions' && activePage !== 'settings'}
      >
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[var(--negative)]/30 bg-[var(--negative-soft)] px-4 py-3 text-[13px] text-[var(--negative)]"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle size={16} strokeWidth={1.5} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => refreshData()}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-medium text-[var(--negative)] hover:bg-[var(--negative)]/10 transition-colors"
            >
              <RefreshCw size={12} strokeWidth={1.5} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {activePage === 'dashboard' && (
          <DashboardPage
            onNavigate={setActivePage}
            onNewTransaction={openNewModal}
            onEditTransaction={openEditModal}
          />
        )}
        {activePage === 'transactions' && (
          <TransactionsPage
            onNewTransaction={openNewModal}
            onEditTransaction={openEditModal}
          />
        )}
        {activePage === 'analytics' && (
          <AnalyticsPage onNewTransaction={openNewModal} />
        )}
        {activePage === 'budgets' && <BudgetsPage />}
        {activePage === 'settings' && <SettingsPage />}
      </AppShell>

      <TransactionModal
        open={modalOpen}
        initialData={editingTx}
        onClose={closeModal}
        onSave={handleSaveTransaction}
      />
    </>
  );
}

/**
 * Root App component.
 *
 * ConnectionGate sits OUTSIDE AuthProvider and FinanceProvider.
 * This ensures no context provider fires any API request until
 * the backend health check succeeds — preventing the "Forbidden"
 * and network errors you see when Render Free is cold-starting.
 */
export default function App() {
  return (
    <ConnectionGate>
      <AuthProvider>
        <FinanceProvider>
          <SpendWiseApp />
        </FinanceProvider>
      </AuthProvider>
    </ConnectionGate>
  );
}
