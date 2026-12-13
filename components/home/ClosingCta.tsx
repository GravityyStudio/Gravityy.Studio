import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import { getContent } from "@/lib/content";
import { posterIfAny, type Case } from "@/lib/casePosters";

/**
 * Closing call to action. "Gravityy (spinning mark) Studio" set huge across the page, a thin rule under it; then a dark
 * card that grows out of a small tile as it scrolls in, blurring the wordmark it covers (data-grow); in it "Start your
 * project.", the last word typed in green, and the two actions. Under it the project screens on a
 * gently curved wall that drifts sideways with the scroll.
 */
export default async function ClosingCta() {
  const { cases } = await getContent();
  const shots = (cases as Case[]).filter((c) => posterIfAny(c.slug));
  const tilt = (i: number, n: number) => ((i - (n - 1) / 2) / ((n - 1) / 2 || 1)) * 24; // -24° … 24°
  return (
    <section id="contact-cta" data-theme="light" aria-labelledby="cta-h" className="overflow-hidden pt-section">
      <div className="container-x">
        <div className="relative">
          <div data-grow-blur aria-hidden="true">
            <p className="flex items-center justify-between gap-[0.15em] whitespace-nowrap text-[clamp(28px,9vw,200px)] font-semibold leading-[0.95] tracking-[-0.035em]">
              <span>Gravityy</span>
              <span className="logo-spin inline-grid h-[0.8em] w-[0.8em] shrink-0 place-items-center">
                <LogoIcon className="h-full w-auto" />
              </span>
              <span>Studio</span>
            </p>
            <p className="mt-4 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted max-sm:flex-col max-sm:items-start max-sm:gap-1 max-sm:text-[10px]">
              <span>Design · Engineering · Automation</span>
              <span className="h-px flex-1 bg-line max-sm:hidden" />
              <span>Websites, apps and growth systems</span>
            </p>
          </div>

          <div
            data-grow
            data-theme="dark"
            className="grid-bg relative mt-12 flex flex-col items-center gap-6 rounded-[var(--r-lg)] bg-[#141414] px-6 py-20 text-center sm:py-28"
          >
            <h2 id="cta-h" className="text-[clamp(40px,7vw,104px)] font-bold uppercase leading-[0.95] tracking-[-0.04em]">
              Start your{" "}
              <span data-split="chars" className="type-caret text-[rgb(var(--brand-green))]">
                project.
              </span>
            </h2>
            <p className="max-w-[40ch] text-[17px] text-white/70">Share a brief. You&rsquo;ll receive a scoped plan and a fixed price.</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/contact#project"
                className="inline-flex min-h-[48px] items-center gap-3 rounded-pill bg-[rgb(var(--brand-green))] pl-6 pr-2 text-[15px] font-medium text-[rgb(var(--ink))] transition-transform hover:-translate-y-0.5"
              >
                Start a project
                <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--brand-green))]">
                  →
                </span>
              </Link>
              <Link href="/contact#audit" className="arrow-link inline-flex min-h-[48px] items-center px-3 text-[15px] font-medium">
                Get a free audit{" "}
                <span aria-hidden="true" className="arrow ml-1">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* the curved wall: each screen turned a little more the further it sits from the centre */}
      <div aria-hidden="true" className="curve-wall relative mt-16">
        <ul data-drift="-12" className="flex w-max gap-4 pl-[8vw]">
          {[...shots, ...shots].map((c, i, arr) => (
            <li
              key={i}
              className="w-[min(60vw,440px)] shrink-0 overflow-hidden rounded-2xl"
              style={{ transform: `perspective(1200px) rotateY(${-tilt(i, arr.length)}deg)` }}
            >
              <span className="relative block aspect-[4/3] bg-raised">
                <Image src={posterIfAny(c.slug)!} alt={`Screenshot of ${c.title}`} fill sizes="440px" quality={50} className="object-cover object-top" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
