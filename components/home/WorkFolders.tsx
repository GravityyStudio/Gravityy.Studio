import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import ArrowSwap from "@/components/ui/ArrowSwap";
import { getContent } from "@/lib/content";
import { fullFor, posterIfAny, type Case } from "@/lib/casePosters";

/**
 * Selected work as folders: each project is a frosted card with a tab cut into its top edge, and its screens tucked
 * into it. As a card scrolls into view the screens rise out of the folder and fan open (data-rise); hovering lifts
 * them a little further. Name and sector top-left, the year-free sector line, an arrow button bottom-right.
 */
type Props = { id?: string; eyebrow?: string; title?: string; limit?: number };

export default async function WorkFolders({ id = "work", eyebrow = "Work", title = "Selected work", limit = 0 }: Props) {
  const all = ((await getContent()).cases as Case[]).filter((c) => posterIfAny(c.slug));
  const cases = limit ? all.slice(0, limit) : all;
  return (
    <section id={id} data-theme="light" aria-labelledby={`${id}-h`} className="py-section">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id={`${id}-h`} data-split="scroll" className="mt-4 text-[clamp(36px,4.4vw,60px)] font-medium leading-[1] tracking-[-0.035em]">
              {title}
            </h2>
          </div>
          <Link href="/work" className="arrow-link inline-flex min-h-[44px] items-center text-[15px] font-medium">
            All work{" "}
            <span aria-hidden="true" className="arrow ml-1">
              <ArrowUpRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
            </span>
          </Link>
        </div>

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 sm:gap-5">
          {cases.map((c) => {
            const [name, line] = c.title.split(":");
            const full = fullFor(c.slug);
            const shots = full
              ? [
                  { src: full, cls: "left-[6%] w-[44%] object-[50%_45%]", rot: "-8" },
                  { src: full, cls: "right-[6%] w-[44%] object-[50%_85%]", rot: "8" },
                  { src: posterIfAny(c.slug)!, cls: "left-[24%] w-[52%]", rot: "0" },
                ]
              : [{ src: posterIfAny(c.slug)!, cls: "left-[20%] w-[60%]", rot: "0" }];
            const live = c.url && !c.url.includes("gravityystudio.com");
            return (
              <li key={c.slug} data-rise className="group relative rounded-[calc(var(--r-lg)+8px)] bg-[rgb(var(--fg)/0.03)] p-3 sm:p-4">
                <div className="relative h-[clamp(120px,14vw,190px)] overflow-hidden">
                  {shots.map((s, i) => (
                    <span
                      key={i}
                      data-rise-img={s.rot}
                      className={`absolute bottom-[-30%] block aspect-[4/3] origin-bottom overflow-hidden rounded-xl border-[3px] border-white shadow-[0_12px_30px_rgb(0_0_0/0.18)] transition-[translate] duration-500 group-hover:[translate:0_-12px] ${s.cls.replace(/object-\S+/, "")}`}
                    >
                      <Image
                        src={s.src}
                        alt={i === shots.length - 1 ? `Screenshot of ${name.trim()}` : `Full-page screenshot of ${name.trim()}`}
                        fill
                        sizes="(min-width:640px) 22vw, 50vw"
                        quality={55}
                        className={`object-cover ${s.cls.match(/object-\S+/)?.[0] ?? "object-top"}`}
                      />
                    </span>
                  ))}
                </div>
                {/* the folder: a frosted front panel with a tab on its top-left edge, over the screens */}
                <div className="folder relative -mt-10 flex min-h-[clamp(200px,20vw,280px)] flex-col justify-between rounded-[var(--r-lg)] rounded-tl-none p-5 sm:p-6">
                  <div>
                    <h3 className="text-[clamp(19px,1.7vw,24px)] font-medium tracking-[-0.025em]">{name}</h3>
                    <p className="mt-1 text-[14px] text-muted">{line?.trim()}</p>
                    <p className="mt-4 line-clamp-3 max-w-[52ch] text-[15px] leading-relaxed text-fg/80">{c.summary}</p>
                    {!!c.stack?.length && (
                      <ul aria-label="Built with" className="mt-4 flex flex-wrap gap-1.5">
                        {c.stack.slice(0, 4).map((t) => (
                          <li key={t} className="rounded-pill border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                    <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-muted">{c.sector}</p>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/work/${c.slug}`}
                        className="group/arrow inline-flex min-h-[48px] items-center gap-2 rounded-pill border border-[rgb(var(--ink)/0.15)] bg-white/60 px-5 text-[14px] font-medium transition-colors duration-300 hover:border-[rgb(var(--ink))] hover:bg-[rgb(var(--ink))] hover:text-white"
                      >
                        Case study <ArrowSwap icon={ArrowRight} />
                        <span className="sr-only">: {name}</span>
                      </Link>
                      {live && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/arrow grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[rgb(var(--ink))] text-[18px] text-white transition-colors duration-300 hover:bg-[rgb(var(--brand-green))] hover:text-[rgb(var(--ink))]"
                        >
                          <ArrowSwap />
                          <span className="sr-only">{name}, live site (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
          {/* an odd number of projects leaves a gap in the grid: fill it with the next one, theirs */}
          {cases.length % 2 === 1 && (
            <li
              data-rise
              className="relative hidden flex-col justify-between overflow-hidden rounded-[calc(var(--r-lg)+8px)] bg-[rgb(var(--ink))] p-6 text-white sm:flex sm:p-8"
            >
              <span aria-hidden="true" className="orb pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-60" />
              <p className="relative font-mono text-[12px] uppercase tracking-[0.12em] text-white/60">Next project</p>
              <div className="relative mt-16">
                <p className="text-[clamp(28px,3vw,44px)] font-medium leading-[1.02] tracking-[-0.035em]">
                  Your product
                  <br />
                  could be here.
                </p>
                <p className="mt-4 max-w-[40ch] text-[15px] leading-relaxed text-white/70">Tell us what you want to build. We reply within one working day.</p>
                <Link
                  href="/contact#project"
                  className="mt-8 inline-flex min-h-[48px] items-center gap-3 rounded-pill bg-[rgb(var(--brand-green))] pl-6 pr-2 text-[15px] font-medium text-[rgb(var(--ink))] transition-transform hover:-translate-y-0.5"
                >
                  Start a project
                  <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--brand-green))]">
                    <ArrowRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
                  </span>
                </Link>
              </div>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
