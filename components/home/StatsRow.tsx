import { getContent } from "@/lib/content";

/**
 * Stats: four numbers the site already commits to elsewhere (services list, work page, FAQ, audit form), counting up
 * once as they enter. The final values are in the HTML, so they read correctly without JS and to screen readers.
 */
export default async function StatsRow() {
  const { services, cases } = await getContent();
  const stats = [
    { n: services.length, suffix: "", label: "Services, one team" },
    { n: cases.length, suffix: "", label: "Projects in the portfolio" },
    { n: 30, suffix: "", label: "Days of support after every launch" },
    { n: 4, suffix: "", label: "Areas tested in the free audit" },
  ];
  return (
    <section data-theme="light" aria-labelledby="stats-h" className="pb-section">
      <div className="container-x">
        <h2 id="stats-h" className="sr-only">
          Gravityy Studio in numbers
        </h2>
        <dl data-stagger className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-2">
              <dt className="max-w-[20ch] text-[15px] text-muted">{s.label}</dt>
              <dd data-count={s.n} data-suffix={s.suffix} className="text-[clamp(64px,7vw,96px)] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {s.n}
                {s.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
