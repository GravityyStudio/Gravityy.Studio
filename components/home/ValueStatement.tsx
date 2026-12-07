import { getContent } from "@/lib/content";

/**
 * Light value statement: the claim set large, its words filling in as it scrolls through the view, then two tall
 * stat cards with numbers the site already states (the services list and the work page).
 */
export default async function ValueStatement() {
  const { services, cases } = await getContent();
  const stats = [
    { n: services.length, label: "Services under one roof, from brand to analytics" },
    { n: cases.length, label: "Projects in the portfolio, each one live to click through" },
  ];
  return (
    <section data-theme="light" aria-labelledby="value-h" className="py-section">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-x-8">
        <p data-reveal className="text-[14px] text-muted lg:col-span-2">
          Why choose us
        </p>
        <div className="lg:col-span-10">
          <h2 id="value-h" data-fill className="max-w-[22ch] text-[clamp(36px,5vw,72px)] font-semibold leading-[1] tracking-[-0.04em]">
            We build for results: sites and apps that turn visitors into customers, then automate what happens next.
          </h2>
          <ul data-stagger className="mt-16 grid gap-4 sm:grid-cols-2 lg:max-w-[760px]">
            {stats.map((s) => (
              <li key={s.label} className="flex min-h-[260px] flex-col justify-between rounded-[var(--r-lg)] bg-surface p-7">
                <span data-count={s.n} className="text-[clamp(56px,6vw,88px)] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                  {s.n}
                </span>
                <span className="max-w-[26ch] text-[16px] text-muted">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
