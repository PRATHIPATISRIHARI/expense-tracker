import { EXPENSE_CATEGORIES, getCategoryColor } from './constants';
import {
  formatMonthLabel,
  formatMonthShort,
  getMonthKey,
  getPreviousMonthKey,
} from './formatters';

export function sortTransactionsDesc(transactions) {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.id.localeCompare(a.id);
  });
}

export function calculateTotalBalance(transactions) {
  return transactions.reduce((sum, tx) => {
    const amt = Number(tx.amount) || 0;
    return tx.type === 'income' ? sum + amt : sum - amt;
  }, 0);
}

export function getAvailableMonths(transactions, activeMonth) {
  const set = new Set(transactions.map((tx) => getMonthKey(tx.date)).filter(Boolean));
  if (activeMonth) set.add(activeMonth);
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export function calculateMonthlySummary(transactions, monthKey) {
  const prevMonthKey = getPreviousMonthKey(monthKey);

  let income = 0;
  let expenses = 0;
  let transactionCount = 0;
  let prevIncome = 0;
  let prevExpenses = 0;

  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    const amt = Number(tx.amount) || 0;
    if (key === monthKey) {
      transactionCount += 1;
      if (tx.type === 'income') income += amt;
      else expenses += amt;
    } else if (key === prevMonthKey) {
      if (tx.type === 'income') prevIncome += amt;
      else prevExpenses += amt;
    }
  }

  const savings = income - expenses;
  const prevSavings = prevIncome - prevExpenses;
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;

  const pctChange = (curr, prev) => {
    if (prev === 0) return curr === 0 ? 0 : null;
    return Math.round(((curr - prev) / Math.abs(prev)) * 100);
  };

  return {
    income,
    expenses,
    savings,
    savingsRate,
    transactionCount,
    prevIncome,
    prevExpenses,
    prevSavings,
    incomeDeltaPct: pctChange(income, prevIncome),
    expenseDeltaPct: pctChange(expenses, prevExpenses),
    savingsDeltaPct: pctChange(savings, prevSavings),
  };
}

export function calculateCategoryBreakdown(transactions, monthKey = null, type = 'expense') {
  const map = new Map();
  let total = 0;

  for (const tx of transactions) {
    if (tx.type !== type) continue;
    if (monthKey && getMonthKey(tx.date) !== monthKey) continue;
    const amt = Number(tx.amount) || 0;
    total += amt;
    const prev = map.get(tx.category) || { category: tx.category, amount: 0, count: 0 };
    prev.amount += amt;
    prev.count += 1;
    map.set(tx.category, prev);
  }

  return Array.from(map.values())
    .sort((a, b) => b.amount - a.amount)
    .map((item) => ({
      ...item,
      color: getCategoryColor(item.category),
      percentage: total > 0 ? Math.round((item.amount / total) * 1000) / 10 : 0,
    }));
}

export function calculateMonthlySeries(transactions, endMonthKey, count = 6) {
  const keys = [];
  let cursor = endMonthKey;
  for (let i = 0; i < count; i += 1) {
    keys.unshift(cursor);
    cursor = getPreviousMonthKey(cursor);
  }

  const totals = new Map(
    keys.map((k) => [
      k,
      {
        monthKey: k,
        label: formatMonthShort(k),
        fullLabel: formatMonthLabel(k),
        income: 0,
        expenses: 0,
        savings: 0,
      },
    ])
  );

  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    const bucket = totals.get(key);
    if (!bucket) continue;
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') bucket.income += amt;
    else bucket.expenses += amt;
  }

  return Array.from(totals.values()).map((entry) => ({
    ...entry,
    income: Math.round(entry.income * 100) / 100,
    expenses: Math.round(entry.expenses * 100) / 100,
    savings: Math.round((entry.income - entry.expenses) * 100) / 100,
  }));
}

export function calculateBudgetProgress(transactions, budgets, monthKey) {
  const spentByCategory = new Map();
  let totalSpent = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (getMonthKey(tx.date) !== monthKey) continue;
    const amt = Number(tx.amount) || 0;
    totalSpent += amt;
    spentByCategory.set(tx.category, (spentByCategory.get(tx.category) || 0) + amt);
  }

  const overallLimit = Number(budgets?.overallMonthly) || 0;
  const overallRemaining = overallLimit - totalSpent;
  const overallPct = overallLimit > 0 ? Math.round((totalSpent / overallLimit) * 100) : 0;

  const getStatus = (spent, limit) => {
    if (limit <= 0) return 'unset';
    if (spent > limit) return 'exceeded';
    if (spent / limit >= 0.85) return 'warning';
    return 'healthy';
  };

  const categoryConfigs = budgets?.categories || {};
  const categoryNames = Array.from(
    new Set([
      ...EXPENSE_CATEGORIES.map((c) => c.id),
      ...Object.keys(categoryConfigs),
      ...Array.from(spentByCategory.keys()),
    ])
  );

  const categories = categoryNames.map((name) => {
    const limit = Number(categoryConfigs[name]) || 0;
    const spent = spentByCategory.get(name) || 0;
    const remaining = limit - spent;
    const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    return {
      category: name,
      color: getCategoryColor(name),
      limit,
      spent,
      remaining,
      pct,
      status: getStatus(spent, limit),
    };
  });

  // Sort: exceeded first, then by limit > 0, then highest spent
  categories.sort((a, b) => {
    if (a.status === 'exceeded' && b.status !== 'exceeded') return -1;
    if (b.status === 'exceeded' && a.status !== 'exceeded') return 1;
    if ((a.limit > 0) !== (b.limit > 0)) return a.limit > 0 ? -1 : 1;
    return b.spent - a.spent;
  });

  return {
    overall: {
      limit: overallLimit,
      spent: totalSpent,
      remaining: overallRemaining,
      pct: overallPct,
      status: getStatus(totalSpent, overallLimit),
    },
    categories,
    exceededCount: categories.filter((c) => c.status === 'exceeded').length,
  };
}
