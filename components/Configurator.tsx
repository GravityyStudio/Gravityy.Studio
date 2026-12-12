"use client";
import { useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useContent } from "./ContentProvider";
import { estimateINR, fmtINR, quoteMessage, recommend, type Option, type Scope } from "@/lib/pricing";
import { approxCurrency, fmtMoney, fromINR } from "@/lib/currency";
import { USD_CONFIRMED } from "@/lib/billing";
import { useCurrency } from "@/hooks/useCurrency";
import { useEnter } from "@/hooks/useEnter";
import { useUI } from "./Providers";
import AnimatedNumber from "./ui/AnimatedNumber";
import Button from "./ui/Button";
import Link from "./ui/SmartLink";

function Options({ legend, opts, value, onPick }: { legend: string; opts: Option[]; value: string; onPick: (id: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-4 text-[16px] font-medium">{legend}</legend>
      <div role="radiogroup" aria-label={legend} className="grid gap-2 sm:grid-cols-3">
        {opts.map((o) => {
          const on = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(o.id)}
              className={`flex min-h-[52px] items-baseline justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-colors duration-200 sm:flex sm:flex-col sm:items-center sm:justify-center sm:text-center sm:min-h-[64px] sm:p-4 ${on ? "bg-fg text-bg" : "bg-bg hover:bg-raised"}`}
            >
              <span className="block text-[15px] font-medium">{o.label}</span>
              <span className={`block text-[13px] sm:mt-1 ${on ? "text-bg/70" : "text-muted"}`}>{o.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Live estimate: pick services, scope and timeline; the figure updates and becomes the quote. Same math as proposals. */
export default function Configurator() {
  const { services, configurator: cfg, fx } = useContent();
  const cur = approxCurrency(useCurrency()[0]); // the visitor's currency; USD for visitors in India
  const money = (n: number) => fmtMoney(fromINR(n, cur, fx), cur);
  const usd = (n: number) => "≈ " + money(n);
  const ref = useRef<HTMLElement>(null);
  const { openContact } = useUI();
  const [sel, setSel] = useState<string[]>(cfg.defaults.sel);
  const [scope, setScope] = useState(cfg.defaults.scope);
  const [timeline, setTimeline] = useState(cfg.defaults.timeline);
  useEnter(ref);

  const scopeO = cfg.SCOPES.find((s) => s.id === scope)!;
  const tlO = cfg.TIMELINES.find((t) => t.id === timeline)!;
  const chosen = useMemo(() => services.filter((s) => sel.includes(s.id)), [sel, services]);
  const inr = estimateINR(
    chosen.map((s) => s.prices),
    scope as Scope,
    tlO.m,
  );
  const plan = recommend(sel, inr);
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const quote = () =>
    openContact(
      quoteMessage({
        services: chosen.map((s) => s.name),
        scope: scopeO.label,
        timeline: tlO.label,
        inr,
        plan: plan.name,
        approx: USD_CONFIRMED ? money(inr) : undefined,
      }),
    );

  return (
    <section ref={ref} id="configurator" aria-labelledby="config-h" className="bg-surface py-[clamp(56px,8vh,96px)]">
      <div className="container-x">
        <div data-enter className="flex flex-col gap-4">
          <h2 id="config-h" data-reveal className="text-[clamp(24px,2.5vw,34px)] font-medium leading-tight">
            Build your estimate
          </h2>
          <p className="max-w-[52ch] text-[16px] leading-relaxed">Pick what you need. The estimate updates as you go and becomes your quote.</p>
        </div>
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="flex flex-col gap-10 lg:col-span-7" data-enter>
            <fieldset>
              <legend className="mb-4 text-[16px] font-medium">
                Services <span className="font-normal text-muted">(pick any)</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {services.map((s) => {
                  const on = sel.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(s.id)}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] transition-colors duration-200 ${on ? "bg-fg text-bg" : "bg-bg hover:bg-raised"}`}
                    >
                      {on && <Check size={14} aria-hidden="true" />}
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <Options legend="Scope" opts={cfg.SCOPES} value={scope} onPick={setScope} />
            <Options legend="Timeline" opts={cfg.TIMELINES} value={timeline} onPick={setTimeline} />
          </div>

          <aside aria-label="Estimate" data-enter className="flex flex-col gap-6 rounded-card bg-bg p-7 sm:p-9 lg:sticky lg:top-28 lg:col-span-5">
            <p aria-live="polite" aria-atomic="true" className="sr-only">
              {`Estimate ${fmtINR(inr)}${USD_CONFIRMED ? `, ${usd(inr)}` : ""}. Recommended plan: ${plan.name}.`}
            </p>
            <div className="flex flex-col gap-3">
              <p aria-hidden="true" className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <AnimatedNumber
                  value={inr}
                  format={fmtINR}
                  className="text-[clamp(30px,3.6vw,42px)] font-semibold leading-none tracking-[-0.02em] tabular-nums"
                />
                {USD_CONFIRMED && <AnimatedNumber value={inr} format={usd} className="text-[18px] text-muted" />}
              </p>
              <p className="text-[15px] text-muted">
                {sel.length
                  ? `Estimate: ${sel.length} service${sel.length > 1 ? "s" : ""} · ${scopeO.label} scope · ${tlO.label} timeline`
                  : "No services selected"}
              </p>
            </div>
            <div className="rounded-2xl bg-surface p-5">
              <p className="text-[15px] text-muted">Recommended plan</p>
              <p className="mt-1 text-[18px] font-medium">{plan.name}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{plan.why}</p>
            </div>
            <Button variant="accent" onClick={quote} disabled={!sel.length} className="w-full">
              Book a consultation
            </Button>
            {sel.length > 0 && (
              <Link
                href={`/quote?s=${sel.join(",")}&scope=${scope}&tl=${timeline}`}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-line text-[15px] transition-colors hover:border-fg/50"
              >
                Download quotation (PDF)
              </Link>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
