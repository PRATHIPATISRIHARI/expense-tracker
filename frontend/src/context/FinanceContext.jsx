import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  createTransaction,
  deleteTransaction as apiDeleteTransaction,
  fetchBudgets,
  fetchCategoryBreakdown,
  fetchDashboardSummary,
  fetchMonthlyTrends,
  fetchTransactions,
  loadSettings,
  saveBudget,
  saveSettings,
  updateTransaction as apiUpdateTransaction,
} from '../services/expenseService';
import { getCategoryColor } from '../utils/constants';
import { getCurrentMonthKey, getMonthKey } from '../utils/formatters';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { isAuthenticated, currentUser } = useAuth();
  const [settings, setSettings] = useState(() => loadSettings());
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey());

  // Backend state
  const [transactions, setTransactions] = useState([]);
  const [budgetsRaw, setBudgetsRaw] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [categoryBreakdownRaw, setCategoryBreakdownRaw] = useState([]);
  const [monthlyTrendsRaw, setMonthlyTrendsRaw] = useState([]);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Guard against race conditions when switching months quickly
  const activeRequestControllerRef = useRef(null);
  const selectedMonthRef = useRef(selectedMonth);
  selectedMonthRef.current = selectedMonth;

  // Persist local UI settings (theme, user name, currency)
  useEffect(() => {
    saveSettings(settings);
    document.documentElement.setAttribute('data-theme', settings.theme === 'dark' ? 'dark' : 'light');
  }, [settings]);

  // Main fetch function to synchronize data from Spring Boot
  const refreshData = async (targetMonth = selectedMonthRef.current) => {
    if (!isAuthenticated) {
      setTransactions([]);
      setBudgetsRaw([]);
      setDashboardSummary(null);
      setCategoryBreakdownRaw([]);
      setMonthlyTrendsRaw([]);
      setIsLoading(false);
      return;
    }

    if (activeRequestControllerRef.current) {
      activeRequestControllerRef.current.abort();
    }
    const controller = new AbortController();
    activeRequestControllerRef.current = controller;
    const { signal } = controller;

    setIsLoading(true);
    setError(null);

    try {
      const [txData, bgData, sumData, catData, trendData] = await Promise.all([
        fetchTransactions({}, signal),
        fetchBudgets(targetMonth, signal),
        fetchDashboardSummary(targetMonth, signal),
        fetchCategoryBreakdown(targetMonth, 'expense', signal),
        fetchMonthlyTrends(targetMonth, 6, signal),
      ]);

      // Guard: Ensure we only commit if this request matches the current active month
      if (selectedMonthRef.current === targetMonth) {
        setTransactions(txData || []);
        setBudgetsRaw(bgData || []);
        setDashboardSummary(sumData || null);
        setCategoryBreakdownRaw(catData || []);
        setMonthlyTrendsRaw(trendData || []);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        return; // Ignore aborted requests from month switching
      }
      setError(err.message || 'Failed to load financial records from backend.');
    } finally {
      if (selectedMonthRef.current === targetMonth) {
        setIsLoading(false);
      }
    }
  };

  // Synchronize when selectedMonth or authentication changes
  useEffect(() => {
    refreshData(selectedMonth);
    return () => {
      if (activeRequestControllerRef.current) {
        activeRequestControllerRef.current.abort();
      }
    };
  }, [selectedMonth, isAuthenticated, currentUser?.id]);

  // Available months list derived dynamically from transactions & current month
  const availableMonths = useMemo(() => {
    const set = new Set(transactions.map((tx) => getMonthKey(tx.date)).filter(Boolean));
    set.add(getCurrentMonthKey());
    if (selectedMonth) set.add(selectedMonth);
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions, selectedMonth]);

  // Transform raw backend summary with safe fallbacks
  const monthlySummary = useMemo(() => {
    if (dashboardSummary) {
      return {
        income: Number(dashboardSummary.monthlyIncome) || 0,
        expenses: Number(dashboardSummary.monthlyExpenses) || 0,
        savings: Number(dashboardSummary.monthlySavings) || 0,
        savingsRate: Number(dashboardSummary.savingsRate) || 0,
        transactionCount: Number(dashboardSummary.transactionCount) || 0,
        incomeDeltaPct: dashboardSummary.incomeDeltaPct,
        expenseDeltaPct: dashboardSummary.expenseDeltaPct,
        savingsDeltaPct: dashboardSummary.savingsDeltaPct,
      };
    }
    return {
      income: 0,
      expenses: 0,
      savings: 0,
      savingsRate: 0,
      transactionCount: 0,
      incomeDeltaPct: null,
      expenseDeltaPct: null,
      savingsDeltaPct: null,
    };
  }, [dashboardSummary]);

  const totalBalance = useMemo(() => {
    if (dashboardSummary && dashboardSummary.totalBalance !== undefined) {
      return Number(dashboardSummary.totalBalance) || 0;
    }
    return 0;
  }, [dashboardSummary]);

  // Transform category breakdown with colors
  const categoryBreakdown = useMemo(() => {
    return categoryBreakdownRaw.map((item) => ({
      category: item.category,
      amount: Number(item.amount) || 0,
      count: Number(item.count) || 0,
      percentage: Number(item.percentage) || 0,
      color: getCategoryColor(item.category),
    }));
  }, [categoryBreakdownRaw]);

  // Transform monthly trends series
  const monthlySeries = useMemo(() => {
    return monthlyTrendsRaw.map((m) => ({
      monthKey: m.monthKey,
      label: m.label,
      income: Number(m.income) || 0,
      expenses: Number(m.expenses) || 0,
      savings: Number(m.savings) || 0,
    }));
  }, [monthlyTrendsRaw]);

  // Transform backend budget response into shape expected by Dashboard and BudgetsPage
  const budgetProgress = useMemo(() => {
    const overallItem = budgetsRaw.find((b) => b.category === 'OVERALL');
    const overallLimit = overallItem ? Number(overallItem.monthlyLimit) || 0 : 0;
    const overallSpent = overallItem ? Number(overallItem.spent) || 0 : monthlySummary.expenses;
    const overallRemaining = overallLimit - overallSpent;
    const overallPct = overallLimit > 0 ? Math.round((overallSpent / overallLimit) * 100) : 0;

    let overallStatus = 'unset';
    if (overallLimit > 0) {
      if (overallSpent > overallLimit) overallStatus = 'exceeded';
      else if (overallSpent / overallLimit >= 0.85) overallStatus = 'warning';
      else overallStatus = 'healthy';
    }

    const categories = budgetsRaw
      .filter((b) => b.category !== 'OVERALL')
      .map((b) => {
        const limit = Number(b.monthlyLimit) || 0;
        const spent = Number(b.spent) || 0;
        const remaining = limit - spent;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;

        let status = 'healthy';
        if (limit <= 0) status = 'unset';
        else if (spent > limit) status = 'exceeded';
        else if (pct >= 85) status = 'warning';

        return {
          id: b.id,
          category: b.category,
          color: getCategoryColor(b.category),
          limit,
          spent,
          remaining,
          pct,
          status,
        };
      });

    // Sort: exceeded first, then limits set, then highest spend
    categories.sort((a, b) => {
      if (a.status === 'exceeded' && b.status !== 'exceeded') return -1;
      if (b.status === 'exceeded' && a.status !== 'exceeded') return 1;
      if ((a.limit > 0) !== (b.limit > 0)) return a.limit > 0 ? -1 : 1;
      return b.spent - a.spent;
    });

    return {
      overall: {
        limit: overallLimit,
        spent: overallSpent,
        remaining: overallRemaining,
        pct: overallPct,
        status: overallStatus,
      },
      categories,
      exceededCount: categories.filter((c) => c.status === 'exceeded').length,
    };
  }, [budgetsRaw, monthlySummary.expenses]);

  // Budgets object structure for compatibility with components reading budgets.overallMonthly and budgets.categories
  const budgets = useMemo(() => {
    const overallItem = budgetsRaw.find((b) => b.category === 'OVERALL');
    const categoriesMap = {};
    for (const b of budgetsRaw) {
      if (b.category !== 'OVERALL') {
        categoriesMap[b.category] = Number(b.monthlyLimit) || 0;
      }
    }
    return {
      overallMonthly: overallItem ? Number(overallItem.monthlyLimit) || 0 : 0,
      categories: categoriesMap,
    };
  }, [budgetsRaw]);

  // ==========================================
  // ASYNC MUTATION ACTIONS
  // ==========================================

  const addTransaction = async (payload) => {
    setIsLoading(true);
    try {
      const created = await createTransaction(payload);
      if (payload.date) {
        const txMonth = payload.date.slice(0, 7);
        if (txMonth !== selectedMonthRef.current) {
          setSelectedMonth(txMonth);
          return created;
        }
      }
      await refreshData();
      return created;
    } catch (err) {
      setError(err.message || 'Failed to add transaction.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateTransaction = async (id, updates) => {
    setIsLoading(true);
    try {
      const updated = await apiUpdateTransaction(id, updates);
      await refreshData();
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to update transaction.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTransaction = async (id) => {
    setIsLoading(true);
    try {
      await apiDeleteTransaction(id);
      await refreshData();
    } catch (err) {
      setError(err.message || 'Failed to delete transaction.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateOverallBudget = async (amount) => {
    setIsLoading(true);
    try {
      await saveBudget({
        category: 'OVERALL',
        monthlyLimit: amount,
        monthKey: selectedMonthRef.current,
      });
      await refreshData();
    } catch (err) {
      setError(err.message || 'Failed to update overall budget.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateCategoryBudget = async (category, amount) => {
    setIsLoading(true);
    try {
      await saveBudget({
        category,
        monthlyLimit: amount,
        monthKey: selectedMonthRef.current,
      });
      await refreshData();
    } catch (err) {
      setError(err.message || 'Failed to update category budget.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateSettings = (partial) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const value = {
    // Data
    transactions,
    budgets,
    settings,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    totalBalance,
    monthlySummary,
    categoryBreakdown,
    monthlySeries,
    budgetProgress,
    // Status
    isLoading,
    error,
    refreshData,
    // Actions
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateOverallBudget,
    updateCategoryBudget,
    updateSettings,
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
