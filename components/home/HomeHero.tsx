import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";
import { posterIfAny, type Case } from "@/lib/casePosters";

/**
 * Light hero: the headline's two lines rise from their masks on load (CSS, so the LCP never waits for JS), the intro
 * and the two actions beside it, then a wide strip of the real project screens that drifts sideways with the scroll.
 * Each screen is a link to its live site.
 */
export default async function HomeHero() {
  const cases = ((await getContent()).cases as Case[]).filter((c) => posterIfAny(c.slug));
  return (
    <section id="top" data-theme="light" aria-labelledby="hero-h" className="overflow-hidden pb-section pt-[132px]">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-8">
        <h1 id="hero-h" className="text-[clamp(52px,9vw,148px)] font-semibold leading-[0.95] tracking-[-0.045em] lg:col-span-12">
          <span className="hero-line">
            <span>Websites and apps</span>
          </span>
          <span className="hero-line">
            <span>that convert.</span>
          </span>
        </h1>
        <div className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8">
          <p className="max-w-[36ch] text-[18px] leading-[1.4] text-muted">
            Gravityy Studio designs, builds and automates websites, apps and the systems behind them, for founders and growing teams in India and worldwide.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact#project" className="btn btn-primary">
              Start a Project
            </Link>
            <Link href="/contact#audit" className="btn btn-ghost">
              Get a free audit
            </Link>
          </div>
        </div>
      </div>

      <ul aria-label="Recent projects" data-drift="-6" className="mt-16 flex w-max gap-4 pl-[var(--gutter)]">
        {[...cases, ...cases].map((c, i) => {
          const name = c.title.split(":")[0];
          const dup = i >= cases.length;
          return (
            <li key={`${c.slug}-${i}`} aria-hidden={dup || undefined}>
              <a
                href={c.url && !c.url.includes("gravityystudio.com") ? c.url : `/work/${c.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={dup ? -1 : undefined}
                className="media-zoom block w-[min(78vw,520px)] overflow-hidden rounded-[var(--r-lg)]"
              >
                <span className="relative block aspect-[4/3] bg-raised">
                  <Image
                    src={posterIfAny(c.slug)!}
                    alt={dup ? "" : `${name}: ${c.alt}`}
                    fill
                    priority={i < 2}
                    sizes="(min-width:768px) 520px, 78vw"
                    quality={60}
                    className="object-cover object-top"
                  />
                </span>
                {!dup && <span className="sr-only">{name}, live site (opens in a new tab)</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
