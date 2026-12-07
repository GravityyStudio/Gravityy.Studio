"use client";
import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, m } from "framer-motion";

type Item = { key: string; title: ReactNode; body: ReactNode; number?: string };

/**
 * Accessible accordion, one item open at a time. Each trigger is a button with aria-expanded and aria-controls; the
 * panel's height animates open and closed (300ms expo-out; instant under reduced motion) and the + turns into ×.
 * "rows": full-width numbered rows (services). "pills": rounded rows (FAQ).
 */
export default function Accordion({ items, variant = "rows", defaultOpen = null, headingLevel = 3 }: { items: Item[]; variant?: "rows" | "pills"; defaultOpen?: number | null; headingLevel?: 2 | 3 }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const base = useId();
  const H = headingLevel === 2 ? "h2" : "h3";
  const rows = variant === "rows";

  return (
    <div data-accordion className={rows ? "flex flex-col" : "flex flex-col gap-3"}>
      {items.map((it, i) => {
        const on = open === i;
        const id = `${base}-${i}`;
        return (
          <div key={it.key} className={rows ? "border-t border-line last:border-b" : "rounded-[var(--r-lg)] bg-surface"}>
            <H>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={id}
                onClick={() => setOpen(on ? null : i)}
                className={`group flex w-full items-center gap-6 text-left ${rows ? "min-h-[88px] py-6" : "min-h-[64px] px-6 py-4"}`}
              >
                {it.number && <span className="w-12 shrink-0 text-[14px] text-muted lg:w-40">{it.number}</span>}
                <span className={`flex-1 ${rows ? "text-[clamp(22px,2.4vw,32px)] font-medium tracking-[-0.02em]" : "text-[17px] font-medium"}`}>{it.title}</span>
                <span
                  aria-hidden="true"
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[22px] leading-none transition-[transform,background-color] duration-300 ease-out ${on ? "rotate-45 bg-fg text-bg" : "bg-raised"}`}
                >
                  +
                </span>
              </button>
            </H>
            <AnimatePresence initial={false}>
              {on && (
                <m.div
                  id={id}
                  role="region"
                  aria-label={typeof it.title === "string" ? it.title : undefined}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className={rows ? "pb-8 lg:pl-[184px]" : "px-6 pb-6"}>{it.body}</div>
                </m.div>
              )}
            </AnimatePresence>
            {/* closed panels stay in the DOM for aria-controls and search engines */}
            {!on && <div id={id} hidden>{it.body}</div>}
          </div>
        );
      })}
    </div>
  );
}
