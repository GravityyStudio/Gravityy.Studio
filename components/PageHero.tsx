import type { ReactNode } from "react";
import Link from "@/components/ui/SmartLink";
import { ArrowLeft } from "lucide-react";

type Props = { title: string; lede: string; crumbs?: [string, string][]; children?: ReactNode; letters?: boolean; label?: string };

/**
 * Inner-page hero in the home page's style: a black rounded panel under the fixed header with the same drifting orbs
 * and dot grid. The section name as a green-starred label, the title large, rising from its mask on load (CSS, so it
 * never waits for JS); beside it, centred on the title, the intro and, on nested pages, a link back to the parent. `letters` types the title
 * in letter by letter instead (the blog). Breadcrumb structured data is emitted by each page.
 */
export default function PageHero({ title, lede, crumbs = [], children, letters = false, label }: Props) {
  const parent = crumbs.length > 1 ? crumbs[crumbs.length - 2] : null;
  const eyebrow = label ?? crumbs[0]?.[0] ?? "Gravityy Studio";
  // long titles ("Website Development") step down a size so no word is ever split mid-word
  const long = title.length > 10;
  const sentence = title.length > 30; // a full-sentence title ("Design, engineering and automation. …")
  return (
    <section aria-labelledby="page-h" className="overflow-hidden pb-[clamp(40px,6vw,88px)] pt-2">
      <div data-theme="dark" className="relative mx-2 overflow-hidden rounded-[var(--r-lg)] bg-black text-white sm:mx-3">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="hero-orb left-[-15%] top-[-30%] h-[90%] w-[70%] bg-[radial-gradient(closest-side,rgb(var(--brand-green)/0.28),transparent)]" />
          <span className="hero-orb right-[-20%] top-[10%] h-[100%] w-[75%] bg-[radial-gradient(closest-side,rgb(255_255_255/0.12),transparent)]" />
          <span className="hero-dots absolute inset-0" />
        </div>
        <div className="relative grid gap-8 px-5 pb-10 pt-[112px] sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-x-8 lg:px-12 lg:pb-14 lg:pt-[150px]">
          {/* the label sits on its own row, so the title and the intro centre on each other */}
          <p className="eyebrow -mb-4 text-white/70 lg:col-span-12">{eyebrow}</p>
          <div className="lg:col-span-8">
            <h1
              id="page-h"
              className={`text-[clamp(52px,10vw,160px)] font-semibold leading-[1] tracking-[-0.05em] ${sentence ? "!text-[clamp(34px,4.6vw,72px)] !leading-[1.05] !tracking-[-0.04em]" : long ? "!text-[clamp(40px,7vw,112px)]" : ""}`}
              {...(letters ? { "data-split": "chars" } : {})}
            >
              {letters ? (
                title
              ) : (
                <span className="hero-line">
                  <span>{title}</span>
                </span>
              )}
            </h1>
          </div>
          <div className="flex flex-col gap-5 lg:col-span-4">
            <p className="max-w-[36ch] text-[clamp(17px,1.5vw,20px)] leading-[1.4] text-white/75">{lede}</p>
            {(parent || children) && (
              <div className="flex flex-wrap items-center gap-4">
                {parent && (
                  <Link
                    href={parent[1]}
                    className="group inline-flex min-h-[44px] items-center gap-2 rounded-pill bg-white/10 px-4 text-[15px] font-medium transition-colors hover:bg-[rgb(var(--brand-green))] hover:text-[rgb(var(--ink))]"
                  >
                    <ArrowLeft size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-0.5" />
                    All {parent[0].toLowerCase()}
                  </Link>
                )}
                {children}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
