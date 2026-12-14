import { CURRENCIES } from '../constants/finance';

export function getCurrencyMeta(currencyCode = 'INR') {
  return CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
}

export function formatCurrency(amount, currencyCode = 'INR', compact = false) {
  const num = Number(amount) || 0;
  const meta = getCurrencyMeta(currencyCode);

  if (compact && Math.abs(num) >= 100000 && currencyCode === 'INR') {
    if (Math.abs(num) >= 10000000) {
      return `${meta.symbol}${(num / 10000000).toFixed(2)}Cr`;
    }
    return `${meta.symbol}${(num / 100000).toFixed(2)}L`;
  }

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateInput, options = {}) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
}

export function toInputDate(dateInput) {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getDaysRemaining(targetDate) {
  if (!targetDate) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  const diffMs = target - now;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}
