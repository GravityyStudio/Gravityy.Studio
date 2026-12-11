// Billing primitives shared by marketing cards, checkout, webhooks and invoices. No imports → safe in client bundles.

export type Region = "IN" | "GLOBAL";
export type Plan = {
  id: string;
  name: string;
  region: Region;
  currency: "INR" | "USD";
  amount_minor: number; // paise / cents, before tax
  interval: "one_time" | "month";
  gst_rate: number; // 0.18 for India, 0 for global
  active: boolean;
  sort: number;
};

export type Addon = { id: string; name: string; description: string | null; price_minor: number; currency: "INR" | "USD"; region: Region };

/** Diagram: IN billing → Razorpay (INR + GST), GLOBAL billing → Stripe (USD). */
export const providerFor = (region: Region) => (region === "IN" ? "razorpay" : "stripe");

export function planTotals(p: Pick<Plan, "amount_minor" | "gst_rate">) {
  const tax = Math.round(p.amount_minor * p.gst_rate);
  return { subtotal: p.amount_minor, tax, total: p.amount_minor + tax };
}

export function formatMinor(minor: number, currency: string) {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: minor % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

// The brief marks the USD figure as a placeholder until the owner confirms it ($1,490 in `plans` was set
// before the INR price was confirmed). While false, USD prices read "On request", USD checkout is closed and USD offers are left out of
// structured data and llms.txt. Set to true once the GLOBAL rows in `plans` hold confirmed prices.
export const USD_CONFIRMED = false;
export const isPlaceholderPrice = (p: Pick<Plan, "currency">) => p.currency === "USD" && !USD_CONFIRMED;
export const priceText = (p: Pick<Plan, "amount_minor" | "currency">) => (isPlaceholderPrice(p) ? "On request" : formatMinor(p.amount_minor, p.currency));

export const REGION_COOKIE = "region";
/** Country → billing region. India (and unknown, e.g. localhost) bills in INR; everyone else in USD. */
export const regionFromCountry = (country?: string | null): Region => (!country || country.toUpperCase() === "IN" ? "IN" : "GLOBAL");

/** "₹1,000 + $20", or "—" when there is nothing. */
export function sumMoney(rows: { currency: string; minor: number }[]) {
  const by = rows.reduce<Record<string, number>>((m, r) => ((m[r.currency] = (m[r.currency] ?? 0) + r.minor), m), {});
  return (
    Object.entries(by)
      .filter(([, v]) => v)
      .map(([c, v]) => formatMinor(Math.round(v), c))
      .join(" + ") || "—"
  );
}

/** "₹14,999 per project + 18% GST" for an active, confirmed plan; null when missing or a placeholder price. */
export const planPriceText = (plans: Plan[], id: string) => {
  const p = plans.find((x) => x.id === id && x.active);
  if (!p || isPlaceholderPrice(p)) return null;
  const tax = p.gst_rate > 0 ? ` + ${Math.round(p.gst_rate * 100)}% GST` : "";
  return `${formatMinor(p.amount_minor, p.currency)}${p.interval === "month" ? " per month" : " per project"}${tax}`;
};
