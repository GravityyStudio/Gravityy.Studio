import type { ReactNode } from "react";
import Link from "@/components/ui/SmartLink";
import { ArrowLeft } from "lucide-react";

type Props = { title: string; lede: string; crumbs?: [string, string][]; children?: ReactNode; letters?: boolean; label?: string };

/**
 * Inner-page hero (light): one giant word or phrase at the left, rising from its mask on load (CSS, so it never waits
 * for JS); on the right a small label, the intro and, on nested pages, a link back to the parent. `letters` types the
 * title in letter by letter instead (the blog). Breadcrumb structured data is emitted by each page.
 */
export default function PageHero({ title, lede, crumbs = [], children, letters = false, label = "2026" }: Props) {
  const parent = crumbs.length > 1 ? crumbs[crumbs.length - 2] : null;
  // long titles ("Website Development") step down a size so no word is ever split mid-word
  const long = title.length > 10;
  return (
    <section data-theme="light" aria-labelledby="page-h" className="pb-[clamp(48px,7vw,96px)] pt-[clamp(132px,14vw,184px)]">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-8">
        <h1 id="page-h" className={`display-lg lg:col-span-8 ${long ? "!text-[clamp(40px,7vw,112px)]" : ""}`} {...(letters ? { "data-split": "chars" } : {})}>
          {letters ? (
            title
          ) : (
            <span className="hero-line">
              <span>{title}</span>
            </span>
          )}
        </h1>
        <div className="flex flex-col gap-5 lg:col-span-4">
          <p className="text-[14px] text-muted">{label}</p>
          <p className="max-w-[36ch] text-[18px] leading-[1.4]">{lede}</p>
          {(parent || children) && (
            <div className="flex flex-wrap items-center gap-4">
              {parent && (
                <Link href={parent[1]} className="group inline-flex min-h-[44px] items-center gap-2 text-[16px] font-medium underline underline-offset-4">
                  <ArrowLeft size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-0.5" />
                  All {parent[0].toLowerCase()}
                </Link>
              )}
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
