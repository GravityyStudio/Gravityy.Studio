"use client";
import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";

export type RailTab = { label: string; href: string; empty: string; cards: ReactNode[] };

/** Tabs over a sideways-scrolling row of cards (the reference's "Trending" strip). Arrow keys move between tabs. */
export default function CardRail({ tabs }: { tabs: RailTab[] }) {
  const [i, setI] = useState(0);
  const row = useRef<HTMLUListElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = tabs[i];
  const go = (n: number) => {
    const next = (n + tabs.length) % tabs.length;
    setI(next);
    tabRefs.current[next]?.focus();
    row.current?.scrollTo({ left: 0 });
  };
  const scroll = (d: number) => row.current?.scrollBy({ left: d * Math.max(240, row.current.clientWidth * 0.8), behavior: "smooth" });

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line">
        <div role="tablist" aria-label="Recent items" className="-mb-px flex min-w-0 gap-1 overflow-x-auto">
          {tabs.map((t, n) => (
            <button
              key={t.label}
              ref={(el) => void (tabRefs.current[n] = el)}
              type="button"
              role="tab"
              id={`rail-tab-${n}`}
              aria-selected={n === i}
              aria-controls="rail-panel"
              tabIndex={n === i ? 0 : -1}
              onClick={() => go(n)}
              onKeyDown={(e) => (e.key === "ArrowRight" ? go(n + 1) : e.key === "ArrowLeft" ? go(n - 1) : null)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-3 text-[14px] transition-colors ${n === i ? "border-fg font-medium text-fg" : "border-transparent text-muted hover:text-fg"}`}
            >
              {t.label}
              <span className="ml-1.5 text-[12px] text-muted tabular-nums">{t.cards.length}</span>
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 gap-1 sm:flex">
          <button
            type="button"
            aria-label="Scroll back"
            onClick={() => scroll(-1)}
            className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Scroll on"
            onClick={() => scroll(1)}
            className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
          >
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div id="rail-panel" role="tabpanel" aria-labelledby={`rail-tab-${i}`} className="pt-4">
        {tab.cards.length ? (
          <ul ref={row} data-lenis-prevent className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
            {tab.cards.map((c, n) => (
              <li key={n} className="w-[min(240px,78vw)] shrink-0 snap-start">
                {c}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[16px] border border-dashed border-line px-6 py-10 text-center text-sm text-muted">{tab.empty}</p>
        )}
        <Link href={tab.href} className="mt-3 inline-flex min-h-[40px] items-center gap-1 text-[13px] font-medium text-muted hover:text-fg">
          All {tab.label.toLowerCase()} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

/** One card in the rail. */
export function RailCard({ href, title, sub, children }: { href: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <Link
      href={href}
      className="card-lift flex h-full min-h-[150px] flex-col gap-3 rounded-[16px] border border-line bg-surface p-4 hover:border-[rgb(var(--line-strong))]"
    >
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-medium">{title}</span>
        {sub && <span className="block truncate text-[13px] text-muted">{sub}</span>}
      </span>
      <span className="mt-auto flex flex-col gap-2 text-[13px]">{children}</span>
    </Link>
  );
}
