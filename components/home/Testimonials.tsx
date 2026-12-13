"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { useContent } from "../ContentProvider";

export type Testimonial = { quote: string; name: string; role: string; company: string; photo: string };

/**
 * Testimonial: one big quote, centred on a dark card with a faint grid. The card grows out of a small quote tile as it
 * scrolls in (data-grow). The name and company sit under the quote in small caps, with the photo or initials; with
 * more than one quote, arrows switch between them. Only real quotes from the CMS; hidden while there are none.
 */
export default function Testimonials({ more = true }: { title?: string; more?: boolean }) {
  const items = (useContent().testimonials as Testimonial[]).filter((t) => t.quote && t.name);
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const t = items[i % items.length];
  const initials = t.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const arrow = "grid h-11 w-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-[rgb(var(--brand-green))] hover:text-[rgb(var(--ink))]";

  return (
    <section id="voices" data-theme="light" aria-labelledby="voices-h" className="py-section">
      <h2 id="voices-h" className="sr-only">
        What clients say
      </h2>
      <div className="container-x">
        <figure
          data-grow
          data-theme="dark"
          className="grid-bg relative flex flex-col items-center gap-8 rounded-[var(--r-lg)] bg-[#141414] px-6 py-16 text-center sm:px-12 lg:py-24"
        >
          <span aria-hidden="true" className="text-[64px] leading-none text-[rgb(var(--brand-green))]">
            &ldquo;
          </span>
          <blockquote aria-live="polite" className="max-w-[30ch] text-[clamp(24px,3vw,40px)] font-medium leading-[1.2] tracking-[-0.02em]">
            {t.quote}
          </blockquote>
          <figcaption className="flex flex-col items-center gap-4">
            <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-white/60">{[t.name, t.role, t.company].filter(Boolean).join(" · ")}</span>
            {t.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- CMS photo URL
              <img src={t.photo} alt={`Photo of ${t.name}`} width={48} height={48} loading="lazy" className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-white text-[15px] font-semibold text-[rgb(var(--ink))]">
                {initials}
              </span>
            )}
          </figcaption>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => setI((n) => (n - 1 + items.length) % items.length)} aria-label="Previous testimonial" className={arrow}>
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => setI((n) => (n + 1) % items.length)} aria-label="Next testimonial" className={arrow}>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </>
            )}
            {more && (
              <Link
                href="/testimonials"
                className="arrow-link inline-flex min-h-[44px] items-center px-2 text-[15px] font-medium text-[rgb(var(--brand-green))]"
              >
                All testimonials{" "}
                <span aria-hidden="true" className="arrow ml-1">
                  <ArrowRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
                </span>
              </Link>
            )}
          </div>
        </figure>
      </div>
    </section>
  );
}
