import type { CurrencyCode } from '../types';

export const CURRENCIES: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' },
  AED: { symbol: 'AED ', rate: 3.67, label: 'AED (Dirham)' },
  PKR: { symbol: 'Rs ', rate: 278, label: 'PKR (Rs)' },
  INR: { symbol: '₹', rate: 84.5, label: 'INR (₹)' },
};

export function formatCurrency(usdAmount: number, currency: CurrencyCode = 'USD'): string {
  const cfg = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = usdAmount * cfg.rate;
  if (currency === 'PKR' || currency === 'INR') {
    return `${cfg.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${cfg.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function splitPriceParts(usdAmount: number, currency: CurrencyCode = 'USD'): {
  symbol: string;
  whole: string;
  fraction: string;
} {
  const cfg = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = usdAmount * cfg.rate;
  if (currency === 'PKR' || currency === 'INR') {
    return {
      symbol: cfg.symbol,
      whole: Math.round(converted).toLocaleString('en-US'),
      fraction: '',
    };
  }
  const fixed = converted.toFixed(2);
  const [w, f] = fixed.split('.');
  return {
    symbol: cfg.symbol,
    whole: Number(w).toLocaleString('en-US'),
    fraction: f,
  };
}

export function getTomorrowDeliveryString(): { dateLabel: string; cutoffCountdown: string } {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const dateLabel = tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const cutoff = new Date(now);
  cutoff.setHours(23, 59, 59, 999);
  const diffMs = Math.max(0, cutoff.getTime() - now.getTime());
  const hrs = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return {
    dateLabel,
    cutoffCountdown: `${hrs} hrs ${mins} mins`,
  };
}

export const FALLBACK_PRODUCT_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <rect width="600" height="600" fill="#F1F5F9"/>
      <rect x="170" y="170" width="260" height="260" rx="28" fill="#E2E8F0"/>
      <path d="M235 315 L285 265 L335 315 L370 280 L405 345 L205 345 Z" fill="#94A3B8"/>
      <circle cx="255" cy="240" r="22" fill="#F97316"/>
      <text x="300" y="480" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="700" font-size="22" fill="#475569">ARM STORE VERIFIED</text>
    </svg>
  `);
