import { useState } from 'react';
import AppShell from './components/layout/AppShell';
import TransactionModal from './components/ExpenseForm';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import AnalyticsPage from './pages/AnalyticsPage';
import BudgetsPage from './pages/BudgetsPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import TransactionsPage from './pages/TransactionsPage';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  transactions: 'Transactions',
  analytics: 'Analytics',
  budgets: 'Budgets',
  settings: 'Settings',
};

function SpendWiseApp() {
  const [activePage, setActivePage] = useState('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const { addTransaction, updateTransaction } = useFinance();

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

  const handleSaveTransaction = (payload) => {
    if (editingTx?.id) {
      updateTransaction(editingTx.id, payload);
    } else {
      addTransaction(payload);
    }
    closeModal();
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

export default function App() {
  return (
    <FinanceProvider>
      <SpendWiseApp />
    </FinanceProvider>
  );
}
