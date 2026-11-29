import { api } from './api';
import { DEFAULT_SETTINGS } from '../utils/constants';

const SETTINGS_KEY = 'spendwise_settings_v2_inr';

// ==========================================
// TRANSACTIONS API
// ==========================================

export async function fetchTransactions(filters = {}, signal) {
  const params = new URLSearchParams();
  if (filters.type && filters.type !== 'all') params.append('type', filters.type);
  if (filters.category && filters.category !== 'all') params.append('category', filters.category);
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.search && filters.search.trim()) params.append('search', filters.search.trim());

  const qs = params.toString();
  const endpoint = `/transactions${qs ? `?${qs}` : ''}`;
  const data = await api.get(endpoint, { signal });
  return Array.isArray(data) ? data : [];
}

export async function createTransaction(payload) {
  return await api.post('/transactions', {
    title: payload.title,
    amount: Number(payload.amount),
    type: payload.type,
    category: payload.category,
    date: payload.date,
    description: payload.description || '',
  });
}

export async function updateTransaction(id, payload) {
  return await api.put(`/transactions/${id}`, {
    title: payload.title,
    amount: Number(payload.amount),
    type: payload.type,
    category: payload.category,
    date: payload.date,
    description: payload.description || '',
  });
}

export async function deleteTransaction(id) {
  return await api.delete(`/transactions/${id}`);
}

// ==========================================
// BUDGETS API
// ==========================================

export async function fetchBudgets(monthKey, signal) {
  const endpoint = monthKey ? `/budgets?monthKey=${encodeURIComponent(monthKey)}` : '/budgets';
  const data = await api.get(endpoint, { signal });
  return Array.isArray(data) ? data : [];
}

export async function saveBudget(payload) {
  return await api.post('/budgets', {
    category: payload.category,
    monthlyLimit: Number(payload.monthlyLimit),
    monthKey: payload.monthKey,
  });
}

export async function updateBudget(id, payload) {
  return await api.put(`/budgets/${id}`, {
    category: payload.category,
    monthlyLimit: Number(payload.monthlyLimit),
    monthKey: payload.monthKey,
  });
}

export async function deleteBudget(id) {
  return await api.delete(`/budgets/${id}`);
}

// ==========================================
// DASHBOARD & ANALYTICS API
// ==========================================

export async function fetchDashboardSummary(monthKey, signal) {
  const endpoint = monthKey ? `/dashboard/summary?monthKey=${encodeURIComponent(monthKey)}` : '/dashboard/summary';
  return await api.get(endpoint, { signal });
}

export async function fetchCategoryBreakdown(monthKey, type = 'expense', signal) {
  const params = new URLSearchParams();
  if (monthKey) params.append('monthKey', monthKey);
  if (type) params.append('type', type);
  const endpoint = `/dashboard/category-breakdown?${params.toString()}`;
  const data = await api.get(endpoint, { signal });
  return Array.isArray(data) ? data : [];
}

export async function fetchMonthlyTrends(endMonthKey, count = 6, signal) {
  const params = new URLSearchParams();
  if (endMonthKey) params.append('endMonthKey', endMonthKey);
  if (count) params.append('count', String(count));
  const endpoint = `/dashboard/monthly-trends?${params.toString()}`;
  const data = await api.get(endpoint, { signal });
  return Array.isArray(data) ? data : [];
}

// ==========================================
// LOCAL SETTINGS (User Profile & Theme)
// ==========================================

export function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return parsed ? { ...DEFAULT_SETTINGS, ...parsed } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota
  }
}
