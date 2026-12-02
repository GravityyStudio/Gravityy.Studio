"use client";
import { useState } from "react";
import Link from "@/components/ui/SmartLink";
import { useContent } from "@/components/ContentProvider";

// The eleven services in three groups; a service added later in the CMS joins the last group.
const GROUPS = [
  { name: "Design", ids: ["brand", "uiux"], sum: "Identity and interfaces, tested with real users before a line of code." },
  { name: "Build", ids: ["web", "app", "mobile", "ecom"], sum: "Sites, web apps, mobile apps and stores, shipped to a staging link every week." },
  { name: "Grow", ids: ["auto", "crm", "cloud", "seo", "data"], sum: "Automation, integrations, hosting, search and the numbers behind every decision." },
];

/**
 * What we do, as an index: three columns of service names at one size. Pointing at or focusing a name brings it to
 * full ink and shows its one-line description in a fixed spot on the right (desktop). Phones close each group with
 * a sentence instead.
 */
export default function ServicesIndex() {
  const { services } = useContent();
  const known = new Set(GROUPS.flatMap((g) => g.ids));
  const groups = GROUPS.map((g, i) => ({
    ...g,
    items: services.filter((s) => g.ids.includes(s.id) || (i === GROUPS.length - 1 && !known.has(s.id))),
  }));
  const [hot, setHot] = useState<string | null>(null);
  const desc = services.find((s) => s.id === hot)?.desc ?? "Eleven services, one team: the same people from the first call to the last release.";

  return (
    <section id="services" aria-labelledby="services-h" className="py-[clamp(96px,10vw,160px)]">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-x-8">
        <h2 id="services-h" data-reveal className="text-[clamp(28px,2.6vw,40px)] font-semibold leading-tight tracking-[-0.02em] lg:col-span-12">
          What we do
        </h2>
        {groups.map((g, i) => (
          <div key={g.name} data-panel className={`lg:col-span-3 ${i === 0 ? "lg:col-start-1" : i === 1 ? "lg:col-start-4" : "lg:col-start-7"}`}>
            <h3 className="text-[18px] font-semibold">{g.name}</h3>
            <ul className="mt-5 flex flex-col">
              {g.items.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/services/${s.id}`}
                    onPointerEnter={() => setHot(s.id)}
                    onPointerLeave={() => setHot(null)}
                    onFocus={() => setHot(s.id)}
                    onBlur={() => setHot(null)}
                    className={`inline-flex min-h-[44px] items-center text-[18px] leading-tight transition-colors duration-200 hover:text-fg focus-visible:text-fg ${hot === s.id ? "text-fg" : "text-muted"}`}
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5 max-w-[34ch] text-[16px] leading-relaxed text-fg lg:hidden">{g.sum}</p>
          </div>
        ))}
        <p aria-live="polite" className="hidden max-w-[30ch] text-[18px] leading-snug text-fg lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:block">
          {desc}
        </p>
      </div>
    </section>
  );
}
