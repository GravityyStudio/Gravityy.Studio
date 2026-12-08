"use client";
import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import { posterIfAny, type Case } from "@/lib/casePosters";

/**
 * Case card: the whole card is one link to the case study. The title and sector sit above a large rounded picture;
 * on hover the picture zooms to 1.03 and a "View" pill appears over it. A project without a picture shows a
 * skeleton-toned tile with its name. Long titles wrap; they never overflow.
 */
export default function WorkCard({ c, priority = false }: { c: Case; priority?: boolean }) {
  const name = c.title.split(":")[0];
  const pic = posterIfAny(c.slug);
  return (
    <Link href={`/work/${c.slug}`} className="group flex h-full flex-col gap-5 rounded-[var(--r-lg)]">
      <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="break-words text-[clamp(24px,2.4vw,32px)] font-semibold leading-tight tracking-[-0.02em]">{name}</span>
        <span className="text-[14px] text-muted">{c.sector}</span>
      </span>
      <span className="media-zoom relative block aspect-[4/3] overflow-hidden rounded-[var(--r-lg)] bg-raised">
        {pic ? (
          <Image
            src={pic}
            alt={c.alt}
            fill
            priority={priority}
            sizes="(min-width:1440px) 690px, (min-width:768px) 48vw, calc(100vw - 32px)"
            quality={60}
            className="object-cover object-top"
          />
        ) : (
          <span className="skeleton absolute inset-0 grid place-items-center p-6 text-center text-[24px] font-semibold">{name}</span>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 inline-flex min-h-[48px] -translate-x-1/2 -translate-y-1/2 scale-90 items-center rounded-pill bg-white px-6 text-[15px] font-medium text-[rgb(var(--ink))] opacity-0 transition-[opacity,transform] duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
        >
          View case study
        </span>
      </span>
      <span className="line-clamp-2 max-w-[60ch] text-[15px] leading-relaxed text-muted">{c.summary}</span>
      {!!c.stack?.length && (
        <span className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[12px] uppercase tracking-[0.08em] text-muted">
          {c.stack.slice(0, 4).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </span>
      )}
    </Link>
  );
}
