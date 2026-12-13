import Link from "@/components/ui/SmartLink";
import serviceCopy from "@/data/service-copy.json";
import { fmtINR, type Scope } from "@/lib/pricing";
import type { Content } from "@/lib/content";

const SCOPES: { id: Scope; label: string; hint: string }[] = [
  { id: "lean", label: "Lean", hint: "MVP, core flows" },
  { id: "standard", label: "Standard", hint: "Full feature set" },
  { id: "advanced", label: "Advanced", hint: "Custom, integrations" },
];
const COPY = serviceCopy as Record<string, { scopes?: Partial<Record<Scope, string>> } | undefined>;

/**
 * Lean vs Standard vs Advanced for every service: the same set prices the estimate uses (standard timeline) and what
 * each scope includes. A table on desktop; on phones each service is a card with its three scopes stacked.
 */
export default function ScopeCompare({ services }: { services: Content["services"] }) {
  return (
    <section id="compare" data-theme="light" aria-labelledby="compare-h" className="py-section">
      <div className="container-x">
        <p className="eyebrow">Compare</p>
        <h2 id="compare-h" data-reveal className="mt-4 text-[clamp(32px,4vw,56px)] font-medium leading-[1.02] tracking-[-0.035em]">
          Lean, Standard or Advanced
        </h2>
        <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-muted">
          What each scope includes and where its price starts, for every service. Prices are on a standard 6–8 week timeline; a priority timeline adds 30% and a
          flexible one takes 10% off.
        </p>

        <div className="mt-12 overflow-hidden rounded-[var(--r-lg)] border border-line">
          <table className="w-full border-collapse text-left text-[15px]">
            <caption className="sr-only">Starting price and inclusions per service for the Lean, Standard and Advanced scopes</caption>
            <thead className="hidden bg-surface md:table-header-group">
              <tr>
                <th scope="col" className="w-[22%] p-5 font-mono text-[12px] font-normal uppercase tracking-[0.08em] text-muted">
                  Service
                </th>
                {SCOPES.map((s) => (
                  <th key={s.id} scope="col" className={`p-5 align-bottom ${s.id === "standard" ? "bg-[rgb(var(--brand-green)/0.12)]" : ""}`}>
                    <span className="block text-[18px] font-semibold tracking-[-0.02em]">{s.label}</span>
                    <span className="block text-[13px] font-normal text-muted">{s.hint}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {services.map((sv) => (
                <tr key={sv.id} className="block border-t border-line first:border-t-0 md:table-row md:first:border-t">
                  <th scope="row" className="block p-5 pb-2 align-top md:table-cell md:pb-5">
                    <Link
                      href={`/services/${sv.id}`}
                      className="font-semibold tracking-[-0.01em] underline decoration-fg/20 underline-offset-4 hover:decoration-fg"
                    >
                      {sv.name}
                    </Link>
                  </th>
                  {SCOPES.map((s) => (
                    <td
                      key={s.id}
                      className={`block px-5 py-3 align-top md:table-cell md:py-5 ${s.id === "standard" ? "md:bg-[rgb(var(--brand-green)/0.06)]" : ""}`}
                    >
                      <span className="flex items-baseline justify-between gap-3 md:block">
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted md:hidden">{s.label}</span>
                        <span className="font-semibold tabular-nums">from {fmtINR(sv.prices[s.id])}</span>
                      </span>
                      {COPY[sv.id]?.scopes?.[s.id] && <span className="mt-1.5 block text-[14px] leading-relaxed text-muted">{COPY[sv.id]!.scopes![s.id]}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-[14px] text-muted">
          Need a mix?{" "}
          <Link href="#configurator" className="font-medium text-fg underline underline-offset-4">
            Build your estimate
          </Link>{" "}
          or{" "}
          <Link href="/contact#project" className="font-medium text-fg underline underline-offset-4">
            ask for a custom quote
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
