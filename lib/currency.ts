// Display currency for the marketing site: India, US, Canada, UK, Europe. Prices are set in INR; other currencies
// are shown converted at the daily rate. Billing (Razorpay INR / Stripe USD) is decided separately in lib/billing.ts.
// No imports → safe in client bundles.

export const CURRENCIES = {
  INR: { place: "India", locale: "en-IN" },
  USD: { place: "United States", locale: "en-US" },
  CAD: { place: "Canada", locale: "en-US" }, // en-US prints CA$, so it never reads as US dollars
  GBP: { place: "United Kingdom", locale: "en-GB" },
  EUR: { place: "Europe", locale: "en-IE" },
} as const;
export type Currency = keyof typeof CURRENCIES;
export const CURRENCY_LIST = Object.keys(CURRENCIES) as Currency[];
export const CURRENCY_COOKIE = "currency";
export const isCurrency = (v: unknown): v is Currency => typeof v === "string" && v in CURRENCIES;

// Euro-area countries (plus the EU's euro users); everyone else outside IN/CA/GB is shown USD.
const EURO = new Set("AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES AD MC SM VA ME XK".split(" "));

/** Visitor country (edge geo header) → display currency. Unknown (e.g. localhost) → INR, like billing. */
export function currencyFromCountry(country?: string | null): Currency {
  const c = country?.toUpperCase();
  if (!c || c === "IN") return "INR";
  if (c === "CA") return "CAD";
  if (c === "GB") return "GBP";
  return EURO.has(c) ? "EUR" : "USD";
}

/** Units of each currency per ₹1. Fallback (Dec 2026) until the daily rate loads; see lib/content.ts. */
export type Fx = Record<Currency, number>;
export const FX_FALLBACK: Fx = { INR: 1, USD: 1 / 95.13, CAD: 1 / 69.4, GBP: 1 / 120.5, EUR: 1 / 103.2 };

/** The "≈" figure next to an INR price: the visitor's currency, or USD for visitors in India. */
export const approxCurrency = (c: Currency): Currency => (c === "INR" ? "USD" : c);

/** Whole units, rounded to tens above 1,000 so converted prices don't look falsely exact. */
export function fmtMoney(amount: number, c: Currency) {
  const n = c !== "INR" && amount >= 1000 ? Math.round(amount / 10) * 10 : Math.round(amount);
  return new Intl.NumberFormat(CURRENCIES[c].locale, { style: "currency", currency: c, maximumFractionDigits: 0 }).format(n);
}

export const fromINR = (inr: number, c: Currency, fx: Fx) => inr * (fx[c] ?? FX_FALLBACK[c]);

/** A converted budget bound on a clean figure: 525 → 500, 2,103 → 2,000, 1,680 → 1,500. */
export function niceRound(x: number) {
  if (x <= 0) return 0;
  const p = 10 ** Math.floor(Math.log10(x));
  return (Math.round((x / p) * 2) / 2) * p;
}
