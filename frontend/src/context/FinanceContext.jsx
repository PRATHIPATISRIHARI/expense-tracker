import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  loadBudgets,
  loadSettings,
  loadTransactions,
  resetAllStorage,
  saveBudgets,
  saveSettings,
  saveTransactions,
} from '../services/expenseService';
import {
  calculateBudgetProgress,
  calculateCategoryBreakdown,
  calculateMonthlySeries,
  calculateMonthlySummary,
  calculateTotalBalance,
  getAvailableMonths,
  sortTransactionsDesc,
} from '../utils/finance';
import { getCurrentMonthKey } from '../utils/formatters';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState(() => loadTransactions());
  const [budgets, setBudgets] = useState(() => loadBudgets());
  const [settings, setSettings] = useState(() => loadSettings());
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const initialTx = loadTransactions();
    const current = getCurrentMonthKey();
    const months = getAvailableMonths(initialTx, current);
    return months.includes(current) ? current : months[0] || current;
  });

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  useEffect(() => {
    saveSettings(settings);
    document.documentElement.setAttribute('data-theme', settings.theme === 'dark' ? 'dark' : 'light');
  }, [settings]);

  const addTransaction = (payload) => {
    const newTx = {
      ...payload,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      amount: Math.round(Number(payload.amount) * 100) / 100,
    };
    setTransactions((prev) => sortTransactionsDesc([newTx, ...prev]));
    if (payload.date) {
      setSelectedMonth(payload.date.slice(0, 7));
    }
    return newTx;
  };

  const updateTransaction = (id, updates) => {
    setTransactions((prev) =>
      sortTransactionsDesc(
        prev.map((tx) =>
          tx.id === id
            ? {
                ...tx,
                ...updates,
                amount: Math.round(Number(updates.amount) * 100) / 100,
              }
            : tx
        )
      )
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const updateOverallBudget = (amount) => {
    setBudgets((prev) => ({
      ...prev,
      overallMonthly: Math.max(0, Math.round(Number(amount) * 100) / 100),
    }));
  };

  const updateCategoryBudget = (category, amount) => {
    const numeric = Math.max(0, Math.round(Number(amount) * 100) / 100);
    setBudgets((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [category]: numeric,
      },
    }));
  };

  const removeCategoryBudget = (category) => {
    setBudgets((prev) => {
      const nextCategories = { ...prev.categories };
      delete nextCategories[category];
      return { ...prev, categories: nextCategories };
    });
  };

  const updateSettings = (partial) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const resetDemoData = () => {
    const fresh = resetAllStorage();
    setTransactions(fresh.transactions);
    setBudgets(fresh.budgets);
    setSettings(fresh.settings);
    setSelectedMonth(getCurrentMonthKey());
  };

  const derived = useMemo(() => {
    const sortedTransactions = sortTransactionsDesc(transactions);
    const availableMonths = getAvailableMonths(sortedTransactions, getCurrentMonthKey());
    const totalBalance = calculateTotalBalance(sortedTransactions);
    const monthlySummary = calculateMonthlySummary(sortedTransactions, selectedMonth);
    const categoryBreakdown = calculateCategoryBreakdown(sortedTransactions, selectedMonth, 'expense');
    const monthlySeries = calculateMonthlySeries(sortedTransactions, selectedMonth, 6);
    const budgetProgress = calculateBudgetProgress(sortedTransactions, budgets, selectedMonth);

    return {
      sortedTransactions,
      availableMonths,
      totalBalance,
      monthlySummary,
      categoryBreakdown,
      monthlySeries,
      budgetProgress,
    };
  }, [transactions, budgets, selectedMonth]);

  const value = {
    transactions: derived.sortedTransactions,
    budgets,
    settings,
    selectedMonth,
    setSelectedMonth,
    availableMonths: derived.availableMonths,
    totalBalance: derived.totalBalance,
    monthlySummary: derived.monthlySummary,
    categoryBreakdown: derived.categoryBreakdown,
    monthlySeries: derived.monthlySeries,
    budgetProgress: derived.budgetProgress,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateOverallBudget,
    updateCategoryBudget,
    removeCategoryBudget,
    updateSettings,
    resetDemoData,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used within FinanceProvider');
  }
  return ctx;
}
