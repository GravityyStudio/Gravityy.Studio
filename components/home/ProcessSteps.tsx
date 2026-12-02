"use client";
import { useState } from "react";

// Three stages of the eight-step process (CMS → Process), in its own words.
const STEPS = [
  {
    title: "Design",
    text: "Workshops, audits and interviews find what limits growth. We agree scope, success metrics and a fixed, dated plan, then design and test the screens.",
  },
  {
    title: "Launch",
    text: "Weekly releases to a staging link you can click through. CRM, email and payments are connected, then QA, performance and SEO checks before a calm go-live.",
  },
  {
    title: "Improve",
    text: "Tracking and dashboards from day one, reviewed every fortnight. We iterate on what the numbers say, add channels and grow the system.",
  },
];

/**
 * Process: three numbered steps (a real sequence, so numbers are used, in an ordered list). The active step, the first
 * by default and then whichever is pointed at or focused, carries a 2px action-blue top rule; the others a dark rule.
 */
export default function ProcessSteps() {
  const [active, setActive] = useState(0);
  return (
    <section id="process" aria-labelledby="process-h" className="bg-bg py-section">
      <div className="container-x">
        <h2 id="process-h" className="display max-w-[18ch]">
          Three steps from first call to growth.
        </h2>
        <ol className="mt-12 grid gap-10 tab:grid-cols-3 tab:gap-8">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              tabIndex={0}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-current={active === i ? "step" : undefined}
              className={`flex flex-col gap-4 border-t-2 pt-6 transition-colors duration-200 ${active === i ? "border-action" : "border-line-dark"}`}
            >
              <span aria-hidden="true" className="text-[56px] font-bold leading-none tracking-[-0.03em] text-muted">
                {i + 1}
              </span>
              <h3 className="text-[32px] font-bold tracking-[-0.03em]">{s.title}</h3>
              <p className="max-w-[40ch] text-[16px] leading-[24px] text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
