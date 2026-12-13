"use client";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import ArrowSwap from "@/components/ui/ArrowSwap";
import { posterIfAny, type Case } from "@/lib/casePosters";

const host = (u?: string) => (u ? u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") : "");

/**
 * Case card: the screenshot whole (its own aspect, nothing cropped) in a browser frame, then name, sector, summary and
 * stack, and two actions: the case study and, for a project that is live elsewhere, the live site. On hover the card
 * lifts and the screenshot eases in a little. A project without a picture shows a skeleton tile with its name.
 */
export default function WorkCard({ c, priority = false }: { c: Case; priority?: boolean }) {
  const name = c.title.split(":")[0];
  const pic = posterIfAny(c.slug);
  const live = c.url && !c.url.includes("gravityystudio.com") ? c.url : "";
  const study = `/work/${c.slug}`;
  return (
    <article className="group/card flex h-full flex-col rounded-[var(--r-lg)] border border-line bg-surface p-2.5 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_28px_60px_rgb(0_0_0/0.10)] motion-reduce:hover:translate-y-0">
      <Link href={study} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-[calc(var(--r-lg)-6px)] border border-line bg-raised">
        <span className="flex items-center gap-1.5 border-b border-line px-3.5 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 truncate font-mono text-[11px] text-muted">{host(live) || `gravityystudio.com${study}`}</span>
        </span>
        <span className="relative block overflow-hidden" style={{ aspectRatio: pic ? `${pic.width} / ${pic.height}` : "4 / 3" }}>
          {pic ? (
            <Image
              src={pic}
              alt={c.alt}
              fill
              priority={priority}
              sizes="(min-width:1440px) 680px, (min-width:768px) 47vw, calc(100vw - 52px)"
              quality={70}
              className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.025] motion-reduce:transition-none"
            />
          ) : (
            <span className="skeleton absolute inset-0 grid place-items-center p-6 text-center text-[24px] font-semibold">{name}</span>
          )}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-3 px-3 pb-3 pt-6 sm:px-4 sm:pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="break-words text-[clamp(22px,2.2vw,30px)] font-semibold leading-tight tracking-[-0.025em]">{name}</h3>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">{c.sector}</span>
        </div>
        <p className="line-clamp-2 max-w-[60ch] text-[15px] leading-relaxed text-muted">{c.summary}</p>
        {!!c.stack?.length && (
          <ul aria-label="Built with" className="flex flex-wrap gap-1.5">
            {c.stack.slice(0, 4).map((t) => (
              <li key={t} className="rounded-pill border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                {t}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link
            href={study}
            className="group/arrow inline-flex min-h-[44px] items-center gap-2 rounded-pill bg-[rgb(var(--ink))] px-5 text-[14px] font-medium text-white transition-colors duration-300 hover:bg-[rgb(var(--brand-green))] hover:text-[rgb(var(--ink))]"
          >
            View case study <ArrowSwap icon={ArrowRight} />
            <span className="sr-only">: {name}</span>
          </Link>
          {live && (
            <a
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              className="group/arrow inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-line px-5 text-[14px] font-medium transition-colors duration-300 hover:border-fg"
            >
              Live site <ArrowSwap />
              <span className="sr-only">: {name} (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
