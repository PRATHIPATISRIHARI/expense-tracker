import { CURRENCIES } from './constants';

export function getCurrencyConfig(currencyCode) {
  return CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
}

export function formatCurrency(amount, currencyCode = 'INR', options = {}) {
  const { showSign = false } = options;
  const config = getCurrencyConfig(currencyCode);
  const numeric = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const absValue = Math.abs(numeric);

  const formatted = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  }).format(absValue);

  if (numeric < 0) return `-${formatted}`;
  if (showSign && numeric > 0) return `+${formatted}`;
  return formatted;
}

export function formatCompactCurrency(amount, currencyCode = 'INR') {
  const config = getCurrencyConfig(currencyCode);
  const numeric = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(numeric);
}

export function formatDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const d = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const d = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function getMonthKey(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  return isoDate.slice(0, 7);
}

export function formatMonthLabel(monthKey, style = 'long') {
  if (!monthKey || !monthKey.includes('-')) return monthKey || '';
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('en-US', {
    month: style === 'short' ? 'short' : 'long',
    year: 'numeric',
  }).format(d);
}

export function formatMonthShort(monthKey) {
  if (!monthKey || !monthKey.includes('-')) return monthKey || '';
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('en-US', { month: 'short' }).format(d);
}

export function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 2, 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey() {
  return getTodayISO().slice(0, 7);
}
