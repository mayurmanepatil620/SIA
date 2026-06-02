export type CurrencyCode = "USD" | "INR";

const USD_TO_INR_RATE = 83;
const STORAGE_KEY = "sia-user-currency";
let currencyResolver: Promise<CurrencyCode> | null = null;

function fallbackCurrencyFromTimezone(): CurrencyCode {
  if (typeof Intl === "undefined") return "USD";
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  return timezone.includes("Kolkata") ? "INR" : "USD";
}

export function formatAmount(amount: number, currency: CurrencyCode) {
  const locale = currency === "INR" ? "en-IN" : "en-US";
  const maximumFractionDigits = currency === "INR" ? 0 : 2;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "INR" ? 0 : 2,
    maximumFractionDigits,
  }).format(amount);
}

export function localizePriceLabel(priceLabel: string, currency: CurrencyCode) {
  if (/free/i.test(priceLabel)) return "FREE";
  const usdAmount = Number(priceLabel.replace(/[^\d.]/g, ""));
  if (Number.isNaN(usdAmount)) return priceLabel;
  const localized = convertUsdAmount(usdAmount, currency);
  return formatAmount(localized, currency);
}

export function convertUsdAmount(amount: number, currency: CurrencyCode) {
  return currency === "INR" ? amount * USD_TO_INR_RATE : amount;
}

export async function detectCurrencyFromIP(): Promise<CurrencyCode> {
  if (typeof window === "undefined") return "USD";
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing === "USD" || existing === "INR") return existing;
  try {
    const response = await fetch("https://ipapi.co/json/");
    if (!response.ok) {
      const fallback = fallbackCurrencyFromTimezone();
      window.localStorage.setItem(STORAGE_KEY, fallback);
      return fallback;
    }
    const data = (await response.json()) as { country_code?: string };
    const detected = data.country_code === "IN" ? "INR" : "USD";
    window.localStorage.setItem(STORAGE_KEY, detected);
    return detected;
  } catch {
    const fallback = fallbackCurrencyFromTimezone();
    window.localStorage.setItem(STORAGE_KEY, fallback);
    return fallback;
  }
}

export function getDefaultCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "USD";
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing === "USD" || existing === "INR") return existing;
  return fallbackCurrencyFromTimezone();
}

export function resolveCurrency() {
  if (!currencyResolver) {
    currencyResolver = detectCurrencyFromIP();
  }
  return currencyResolver;
}