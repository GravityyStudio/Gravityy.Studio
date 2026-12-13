// Quotations and invoices (table public.documents). Pure helpers, no imports from server code → safe anywhere.
// Amounts are whole rupees. Timeline adjustment and GST follow the quotation template: Priority (rush) +30%,
// Flexible −10%, GST 18% on the adjusted subtotal.
import { fmtINR } from "./pricing";

export type DocKind = "quote" | "invoice";
export type Timeline = "flexible" | "standard" | "rush";
export type DocItem = { service: string; scope: string; description: string; amount: number };
export type DocClient = { name?: string; company?: string; address?: string; email?: string; phone?: string; gstin?: string };
export type Doc = {
  id?: string;
  kind: DocKind;
  number: string;
  token?: string;
  status: string;
  client: DocClient;
  project: string | null;
  timeline: Timeline;
  items: DocItem[];
  tax_rate: number;
  notes: string | null;
  issued_on: string;
  due_on: string | null;
};

export const TIMELINES: Record<Timeline, { label: string; weeks: string; m: number }> = {
  flexible: { label: "Flexible", weeks: "10+ weeks", m: 0.9 },
  standard: { label: "Standard", weeks: "6–8 weeks", m: 1 },
  rush: { label: "Priority", weeks: "under 4 weeks", m: 1.3 },
};

export const STATUSES = ["draft", "sent", "accepted", "declined", "paid", "void"] as const;

export function totals(d: Pick<Doc, "items" | "timeline" | "tax_rate">) {
  const subtotal = d.items.reduce((a, i) => a + (Number(i.amount) || 0), 0);
  const adjustment = Math.round(subtotal * (TIMELINES[d.timeline].m - 1));
  const tax = Math.round((subtotal + adjustment) * d.tax_rate);
  return { subtotal, adjustment, tax, total: subtotal + adjustment + tax };
}

export const money = (n: number) => (n < 0 ? "−" : "") + fmtINR(Math.abs(n));

export const fmtDate = (iso: string) =>
  new Date(iso + (iso.length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export const addDays = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** Today in India, as YYYY-MM-DD. */
export const todayIST = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

type Service = { id: string; name: string; desc: string; prices: Record<string, number> };

/** One line per chosen service, priced from the studio's price list for the scope. */
export function itemsFor(services: Service[], ids: string[], scope: "lean" | "standard" | "advanced"): DocItem[] {
  const label = scope[0].toUpperCase() + scope.slice(1);
  return services.filter((s) => ids.includes(s.id)).map((s) => ({ service: s.name, scope: label, description: s.desc, amount: s.prices[scope] }));
}

/** Advance and balance in whole rupees (GST included). The advance is 50% of the total unless the studio set an amount. */
export function paySchedule(total: number, advanceAmount?: number | null) {
  const advance = Math.min(total, advanceAmount && advanceAmount > 0 ? advanceAmount : Math.round(total / 2));
  return { advance, balance: total - advance };
}

/**
 * What the client can pay right now, given what they have paid (rupees): the rest of the advance first; then, once the
 * studio opens it at project completion, the balance. Null when nothing is due yet (or everything is paid).
 */
export function dueNow(o: {
  total: number;
  advanceAmount?: number | null;
  paid: number;
  balanceOpen: boolean;
}): { stage: "advance" | "balance"; amount: number } | null {
  const { advance } = paySchedule(o.total, o.advanceAmount);
  if (o.paid < advance) return { stage: "advance", amount: advance - o.paid };
  const rest = o.total - o.paid;
  return rest > 0 && o.balanceOpen ? { stage: "balance", amount: rest } : null;
}
