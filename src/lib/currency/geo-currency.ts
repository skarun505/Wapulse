export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'BRL';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromUsd: number;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($) — Global', rateFromUsd: 1, locale: 'en-US' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹) — India', rateFromUsd: 84, locale: 'en-IN' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€) — Europe', rateFromUsd: 0.92, locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£) — UK', rateFromUsd: 0.79, locale: 'en-GB' },
  AED: { code: 'AED', symbol: 'AED ', label: 'AED — UAE', rateFromUsd: 3.67, locale: 'en-AE' },
  SGD: { code: 'SGD', symbol: 'S$', label: 'SGD (S$) — Singapore', rateFromUsd: 1.34, locale: 'en-SG' },
  BRL: { code: 'BRL', symbol: 'R$', label: 'BRL (R$) — Brazil', rateFromUsd: 5.7, locale: 'pt-BR' },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

/**
 * Detects the best-matching currency from the user's browser timezone
 * and locale (zero external IP lookup needed, works offline & instant).
 */
export function detectCurrencyFromLocation(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD';

  try {
    const saved = localStorage.getItem('wapulse.currency') as CurrencyCode | null;
    if (saved && saved in CURRENCIES) return saved;
  } catch {
    // ignore storage errors
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lang = navigator.language || '';

    if (tz.includes('Kolkata') || tz.includes('Calcutta') || lang.endsWith('-IN')) return 'INR';
    if (tz === 'Europe/London' || lang.endsWith('-GB')) return 'GBP';
    if (tz.includes('Dubai') || tz.includes('Abu_Dhabi') || lang.endsWith('-AE')) return 'AED';
    if (tz.includes('Singapore') || lang.endsWith('-SG')) return 'SGD';
    if (tz.includes('Sao_Paulo') || lang.endsWith('-BR')) return 'BRL';
    if (tz.startsWith('Europe/')) return 'EUR';
  } catch {
    // ignore Intl errors
  }

  return 'USD';
}

export function formatConvertedPrice(usdAmount: number, code: CurrencyCode): string {
  const cfg = CURRENCIES[code] ?? CURRENCIES.USD;
  if (usdAmount === 0) return `${cfg.symbol}0`;

  const raw = usdAmount * cfg.rateFromUsd;
  // Round cleanly to SaaS-friendly numbers (nearest 10 for INR/BRL, nearest integer otherwise)
  const rounded =
    code === 'INR' || code === 'BRL'
      ? Math.round(raw / 10) * 10
      : Math.round(raw);

  return `${cfg.symbol}${rounded.toLocaleString(cfg.locale)}`;
}

export interface MetaTemplateRates {
  marketing: number;
  utility: number;
  auth: number;
}

/**
 * Illustrative regional Meta WhatsApp Business API rates per delivered
 * template message in each currency's native unit (Service replies
 * inside the 24h customer-service window remain free).
 */
export const META_TEMPLATE_RATES: Record<CurrencyCode, MetaTemplateRates> = {
  INR: { marketing: 0.78, utility: 0.12, auth: 0.12 },
  USD: { marketing: 0.025, utility: 0.004, auth: 0.0135 },
  EUR: { marketing: 0.068, utility: 0.025, auth: 0.045 },
  GBP: { marketing: 0.042, utility: 0.018, auth: 0.028 },
  AED: { marketing: 0.14, utility: 0.055, auth: 0.08 },
  SGD: { marketing: 0.098, utility: 0.035, auth: 0.06 },
  BRL: { marketing: 0.35, utility: 0.045, auth: 0.17 },
};

export function formatLocalAmount(amount: number, code: CurrencyCode): string {
  const cfg = CURRENCIES[code] ?? CURRENCIES.USD;
  const rounded = Math.round(amount);
  return `${cfg.symbol}${rounded.toLocaleString(cfg.locale)}`;
}

export function formatUnitRate(rate: number, code: CurrencyCode): string {
  const cfg = CURRENCIES[code] ?? CURRENCIES.USD;
  return `${cfg.symbol}${rate}`;
}
