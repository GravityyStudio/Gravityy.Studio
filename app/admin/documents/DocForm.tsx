"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { TIMELINES, itemsFor, money, paySchedule, totals, type Doc, type DocItem, type Timeline } from "@/lib/docs";
import { saveDocument } from "./actions";

type Service = { id: string; name: string; desc: string; prices: Record<string, number> };
const field = "w-full rounded-xl border border-[rgb(var(--line-strong))] bg-transparent px-3 py-2.5 text-sm";

function Input({ label, ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="text-muted">{label}</span>
      <input className={field} {...p} />
    </label>
  );
}

/** Create / edit a quotation or invoice. Lines start from the price list and stay editable. */
export default function DocForm({ doc, services }: { doc: Doc & { id?: string; advance_amount?: number | null }; services: Service[] }) {
  const [items, setItems] = useState<DocItem[]>(doc.items);
  const [timeline, setTimeline] = useState<Timeline>(doc.timeline);
  const [tax, setTax] = useState(doc.tax_rate);
  const [scope, setScope] = useState<"lean" | "standard" | "advanced">("standard");
  const t = totals({ items, timeline, tax_rate: tax });
  const [advance, setAdvance] = useState(doc.advance_amount ? String(doc.advance_amount) : "");
  const sched = paySchedule(t.total, Number(advance) || null);
  const set = (i: number, k: keyof DocItem, v: string) => setItems((a) => a.map((x, j) => (j === i ? { ...x, [k]: k === "amount" ? Number(v) || 0 : v } : x)));
  const c = doc.client;

  return (
    <form action={saveDocument} className="grid gap-8">
      {doc.id && <input type="hidden" name="id" value={doc.id} />}
      <input type="hidden" name="kind" value={doc.kind} />
      <input type="hidden" name="items" value={JSON.stringify(items)} />

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-[17px] font-semibold">{doc.kind === "quote" ? "Prepared for" : "Bill to"}</legend>
        <Input label="Client name" name="name" defaultValue={c.name} required maxLength={120} />
        <Input label="Company" name="company" defaultValue={c.company} maxLength={160} />
        <Input label="Email (to send it)" name="email" type="email" defaultValue={c.email} maxLength={254} />
        <Input label="Phone" name="phone" defaultValue={c.phone} maxLength={30} />
        <Input label="Address, city, state – PIN" name="address" defaultValue={c.address} maxLength={300} />
        <Input label="Client GSTIN (optional)" name="gstin" defaultValue={c.gstin} maxLength={20} />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-[17px] font-semibold">Project</legend>
        <Input label="Project title" name="project" defaultValue={doc.project ?? ""} placeholder="Business Website + Brand Refresh" maxLength={200} />
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted">Timeline</span>
          <select name="timeline" value={timeline} onChange={(e) => setTimeline(e.target.value as Timeline)} className={field}>
            {Object.entries(TIMELINES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label} ({v.weeks}){v.m !== 1 ? ` · ${v.m > 1 ? "+" : "−"}${Math.round(Math.abs(v.m - 1) * 100)}%` : ""}
              </option>
            ))}
          </select>
        </label>
        <Input label="Date" name="issued_on" type="date" defaultValue={doc.issued_on} required />
        <Input label={doc.kind === "quote" ? "Valid until" : "Due date"} name="due_on" type="date" defaultValue={doc.due_on ?? ""} />
        <label className="grid gap-1.5 text-sm">
          <span className="text-muted">Tax</span>
          <select name="tax_rate" value={tax} onChange={(e) => setTax(Number(e.target.value))} className={field}>
            <option value={0.18}>GST 18%</option>
            <option value={0}>No GST</option>
          </select>
        </label>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="mb-3 text-[17px] font-semibold">Services</legend>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Add from price list at</span>
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as typeof scope)}
            className="rounded-xl border border-[rgb(var(--line-strong))] bg-transparent px-2 py-1.5"
          >
            <option value="lean">Lean</option>
            <option value="standard">Standard</option>
            <option value="advanced">Advanced</option>
          </select>
          <span className="text-muted">scope:</span>
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setItems((a) => [...a, ...itemsFor(services, [s.id], scope)])}
              className="rounded-full border border-[rgb(var(--line-strong))] px-3 py-1.5 hover:bg-raised"
            >
              + {s.name}
            </button>
          ))}
        </div>
        {items.map((it, i) => (
          <div key={i} className="grid gap-2 rounded-2xl border border-[rgb(var(--line-strong))] p-3 sm:grid-cols-[1.2fr_0.6fr_2fr_0.8fr_auto]">
            <input aria-label="Service" value={it.service} onChange={(e) => set(i, "service", e.target.value)} className={field} required maxLength={120} />
            <input aria-label="Scope" value={it.scope} onChange={(e) => set(i, "scope", e.target.value)} className={field} maxLength={40} />
            <input aria-label="Description" value={it.description} onChange={(e) => set(i, "description", e.target.value)} className={field} maxLength={400} />
            <input aria-label="Amount in rupees" type="number" value={it.amount} onChange={(e) => set(i, "amount", e.target.value)} className={field} />
            <button
              type="button"
              aria-label={`Remove ${it.service}`}
              onClick={() => setItems((a) => a.filter((_, j) => j !== i))}
              className="grid min-h-[44px] place-items-center px-3 text-muted hover:text-fg"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems((a) => [...a, { service: "", scope: "", description: "", amount: 0 }])}
          className="inline-flex w-fit items-center gap-2 text-sm underline underline-offset-4"
        >
          <Plus size={14} aria-hidden="true" /> Add a custom line
        </button>
        <dl className="ml-auto grid w-full max-w-[340px] gap-1 text-sm">
          {(
            [
              ["Subtotal", t.subtotal],
              ["Timeline adjustment", t.adjustment],
              ["GST", t.tax],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="flex justify-between text-muted">
              <dt>{k}</dt>
              <dd className="tabular-nums">{money(v)}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-[rgb(var(--line-strong))] pt-2 text-base font-semibold">
            <dt>{doc.kind === "quote" ? "Grand total" : "Balance due"}</dt>
            <dd className="tabular-nums">{money(t.total)}</dd>
          </div>
        </dl>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="mb-3 text-[17px] font-semibold">Payment schedule</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm">
            <span className="text-muted">Advance to start, in rupees incl. GST (empty = 50% of the total)</span>
            <input
              name="advance_amount"
              type="number"
              min={1}
              max={t.total || undefined}
              step={1}
              value={advance}
              onChange={(e) => setAdvance(e.target.value)}
              placeholder={`50% = ${money(Math.round(t.total / 2))}`}
              className={field}
            />
          </label>
          <p className="self-end pb-2 text-sm text-muted">
            The client pays <strong className="text-fg">{money(sched.advance)}</strong> now from their link, and{" "}
            <strong className="text-fg">{money(sched.balance)}</strong> once you open the final payment at completion.
          </p>
        </div>
      </fieldset>

      <label className="grid gap-1.5 text-sm">
        <span className="text-muted">{doc.kind === "quote" ? "Extra note under the terms (optional)" : "Notes (default: Thanks for your business.)"}</span>
        <textarea name="notes" defaultValue={doc.notes ?? ""} rows={3} maxLength={2000} className={field} />
      </label>

      <button className="btn btn-primary w-fit" disabled={!items.length}>
        Save {doc.kind === "quote" ? "quotation" : "invoice"}
      </button>
    </form>
  );
}
