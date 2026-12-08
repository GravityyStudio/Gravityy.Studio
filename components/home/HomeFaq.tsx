"use client";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import { useContent } from "../ContentProvider";

/**
 * FAQ as a stack of folders: each question is a card with a dark tab on its top edge, a big number, the question and
 * a round toggle. Opening one (button aria-expanded / aria-controls) slides the answer in above the question as a
 * chat bubble from the studio; one is open at a time. Every answer stays in the HTML, so the FAQPage structured
 * data matches the page.
 */
export default function HomeFaq({ heading = "Frequently asked questions", allLink = true }: { heading?: string; allLink?: boolean }) {
  const { faq, site } = useContent();
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section id="faq" data-theme="light" aria-labelledby="faq-h" className="py-section">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="flex flex-col gap-5 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" data-split="scroll" className="text-[clamp(36px,4.6vw,64px)] font-semibold leading-[1] tracking-[-0.04em]">
            {heading}
          </h2>
          <p className="max-w-[32ch] text-[16px] text-muted">
            Still have a question? Write to{" "}
            <a href={`mailto:${site.email}`} className="text-fg underline underline-offset-4">
              {site.email}
            </a>
            .
          </p>
          {allLink && (
            <Link href="/faq" className="btn btn-ghost w-fit">
              All questions
            </Link>
          )}
        </div>
        <ul className="flex flex-col gap-4 lg:col-span-8">
          {faq.map((f, i) => {
            const on = open === i;
            return (
              <li key={f.q} data-reveal className="faq-folder relative pt-4">
                <div
                  className={`relative overflow-hidden rounded-[22px] border-2 bg-surface transition-colors duration-300 ${on ? "border-[rgb(var(--fg))]" : "border-line"}`}
                >
                  <div
                    id={`${id}-${i}`}
                    role="region"
                    aria-labelledby={`${id}-q${i}`}
                    className={`grid transition-[grid-template-rows] duration-500 [transition-timing-function:var(--ease-out)] ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden" inert={!on || undefined}>
                      <div className="m-3 mb-0 rounded-[16px] border border-line p-4 sm:p-5">
                        <p className="flex items-center gap-2 text-[13px] font-semibold">
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-[rgb(var(--ink))] text-white">
                            <LogoIcon className="h-3 w-auto" />
                          </span>
                          Gravityy
                        </p>
                        <p className="mt-2 text-[15px] leading-[1.5] text-muted">{f.a}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    id={`${id}-q${i}`}
                    aria-expanded={on}
                    aria-controls={`${id}-${i}`}
                    onClick={() => setOpen(on ? -1 : i)}
                    className="flex min-h-[72px] w-full items-center gap-4 px-5 py-4 text-left sm:gap-6"
                  >
                    <span className="text-[clamp(22px,2.2vw,30px)] font-medium tabular-nums tracking-[-0.02em]">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 text-[clamp(16px,1.4vw,19px)] font-medium">{f.q}</span>
                    <span
                      aria-hidden="true"
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-300 ${on ? "rotate-45 bg-[rgb(var(--brand-green))] text-[rgb(var(--ink))]" : "bg-[rgb(var(--fg))] text-[rgb(var(--bg))]"}`}
                    >
                      <Plus size={16} />
                    </span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
