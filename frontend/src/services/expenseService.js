import {
  DEFAULT_BUDGETS,
  DEFAULT_SETTINGS,
  SAMPLE_TRANSACTIONS,
} from '../utils/constants';

const STORAGE_KEYS = {
  transactions: 'spendwise_transactions_v1',
  budgets: 'spendwise_budgets_v1',
  settings: 'spendwise_settings_v1',
};

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors safely in frontend-only mode
  }
}

export function loadTransactions() {
  const stored = readJson(STORAGE_KEYS.transactions, null);
  if (Array.isArray(stored)) return stored;
  writeJson(STORAGE_KEYS.transactions, SAMPLE_TRANSACTIONS);
  return SAMPLE_TRANSACTIONS;
}

export function saveTransactions(transactions) {
  writeJson(STORAGE_KEYS.transactions, transactions);
}

export function loadBudgets() {
  const stored = readJson(STORAGE_KEYS.budgets, null);
  if (stored && typeof stored === 'object' && stored.categories) {
    return {
      overallMonthly: Number(stored.overallMonthly) || 0,
      categories: stored.categories,
    };
  }
  writeJson(STORAGE_KEYS.budgets, DEFAULT_BUDGETS);
  return DEFAULT_BUDGETS;
}

export function saveBudgets(budgets) {
  writeJson(STORAGE_KEYS.budgets, budgets);
}

export function loadSettings() {
  const stored = readJson(STORAGE_KEYS.settings, null);
  if (stored && typeof stored === 'object') {
    return { ...DEFAULT_SETTINGS, ...stored };
  }
  writeJson(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings) {
  writeJson(STORAGE_KEYS.settings, settings);
}

export function resetAllStorage() {
  writeJson(STORAGE_KEYS.transactions, SAMPLE_TRANSACTIONS);
  writeJson(STORAGE_KEYS.budgets, DEFAULT_BUDGETS);
  writeJson(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  return {
    transactions: SAMPLE_TRANSACTIONS,
    budgets: DEFAULT_BUDGETS,
    settings: DEFAULT_SETTINGS,
  };
}
