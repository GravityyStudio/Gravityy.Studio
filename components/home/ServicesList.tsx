import { ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";

type Service = { id: string; name: string; desc: string; tags: string[] };

/**
 * Services as numbered rows: 01–11, the name, what it is, the tools as chips and an arrow, with hairlines between.
 * Each row rises in as it enters. Then a "what we build" chip line.
 */
export default async function ServicesList() {
  const services = (await getContent()).services as Service[];
  return (
    <section id="services" data-theme="light" aria-labelledby="services-h" className="py-section">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <div className="lg:col-span-8">
            <p className="eyebrow">Services</p>
            <h2 id="services-h" data-split="scroll" className="mt-4 text-[clamp(34px,4.2vw,62px)] font-semibold leading-[1] tracking-[-0.04em]">
              One studio.
              <br className="max-sm:hidden" /> One accountable team.
            </h2>
          </div>
          <div data-reveal className="flex flex-col items-start gap-4 lg:col-span-4 lg:col-start-9">
            <p className="text-[17px] leading-[1.45] text-muted">Every product we build is made to bring in customers, not just to look good.</p>
            <Link href="/services" className="arrow-link inline-flex min-h-[44px] items-center text-[15px] font-medium">
              Explore services{" "}
              <span aria-hidden="true" className="arrow ml-1">
                <ArrowRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
              </span>
            </Link>
          </div>
        </div>

        <ol className="mt-14 border-t border-line">
          {services.map((s, i) => (
            <li
              key={s.id}
              data-reveal
              className="group relative grid gap-4 border-b border-line py-7 sm:grid-cols-[48px_1fr_auto] lg:grid-cols-[64px_minmax(0,5fr)_minmax(0,5fr)_auto] lg:items-center lg:gap-8"
            >
              <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-[clamp(26px,3vw,40px)] font-medium leading-[1.05] tracking-[-0.03em] transition-transform duration-500 group-hover:translate-x-2">
                {s.name}
              </h3>
              <div className="flex flex-col gap-3 sm:col-start-2 lg:col-start-auto">
                <p className="max-w-[46ch] text-[16px] leading-[1.45] text-muted">{s.desc}</p>
                <ul aria-label="Tools" className="flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <li key={t} className="rounded-pill border border-line px-3 py-1 text-[12px]">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/services"
                className="grid h-12 w-12 place-items-center self-start rounded-full border border-line transition-colors after:absolute after:inset-0 group-hover:border-transparent group-hover:bg-[rgb(var(--ink))] group-hover:text-white max-sm:absolute max-sm:right-0 max-sm:top-6 sm:row-start-1 sm:col-start-3 lg:col-start-4 lg:self-center"
              >
                <span aria-hidden="true">
                  <ArrowRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
                </span>
                <span className="sr-only">{s.name}</span>
              </Link>
            </li>
          ))}
        </ol>

        <div data-reveal className="mt-10 flex flex-wrap items-center gap-2">
          <span className="mr-3 font-mono text-[12px] uppercase tracking-[0.12em] text-muted">What we build</span>
          {["Websites", "Web apps", "Mobile apps", "SaaS", "E-commerce", "Dashboards", "Automations"].map((t) => (
            <span key={t} className="rounded-pill bg-surface px-4 py-2 font-mono text-[13px]">
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
