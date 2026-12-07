"use client";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { useContent } from "../ContentProvider";

export type Testimonial = { quote: string; name: string; role: string; company: string; photo: string };

/**
 * Testimonials (black section): large quotes on rounded cards in a native snap-scroll row (swipe on touch, arrow
 * pills on desktop, arrow keys when the row is focused). Each card ends with the photo (or initials) and the name,
 * role and company. Only real quotes from the CMS (Admin → Content → Testimonials); hidden while there are none.
 */
export default function Testimonials({ title = "In their words", more = true }: { title?: string; more?: boolean }) {
  const items = (useContent().testimonials as Testimonial[]).filter((t) => t.quote && t.name);
  const track = useRef<HTMLUListElement>(null);
  if (!items.length) return null;
  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "grid h-12 w-12 place-items-center rounded-pill bg-white/10 transition-colors hover:bg-[rgb(var(--accent))] hover:text-[rgb(var(--ink))]";
  const initials = (n: string) =>
    n
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <section id="voices" data-theme="dark" aria-labelledby="voices-h" className="py-section">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <p data-reveal className="text-[14px] text-muted lg:col-span-2">
            What clients say
          </p>
          <h2 id="voices-h" data-split="scroll" className="display-sm lg:col-span-7">
            {title}
          </h2>
          <div className="flex items-center gap-2 lg:col-span-3 lg:justify-end">
            {more && (
              <Link href="/testimonials" className="arrow-link mr-2 inline-flex min-h-[44px] items-center text-[15px] font-medium">
                All testimonials <span aria-hidden="true" className="arrow ml-1">↗</span>
              </Link>
            )}
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className={arrow}>
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className={arrow}>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
        <ul
          ref={track}
          tabIndex={0}
          aria-label="Testimonials"
          className="mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((t) => (
            <li
              key={t.name + t.quote.slice(0, 20)}
              className={`flex shrink-0 snap-start flex-col justify-between gap-12 rounded-[var(--r-lg)] bg-surface p-8 sm:p-10 ${items.length === 1 ? "w-full" : "w-[88%] sm:w-[70%] lg:w-[calc(50%-8px)]"}`}
            >
              <blockquote className="text-[clamp(22px,2.2vw,32px)] font-medium leading-[1.25] tracking-[-0.02em]">“{t.quote}”</blockquote>
              <figure className="flex items-center gap-4">
                {t.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- CMS photo URL (Supabase Storage or external)
                  <img src={t.photo} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-pill object-cover" />
                ) : (
                  <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-pill bg-white text-[16px] font-semibold text-[rgb(var(--ink))]">
                    {initials(t.name)}
                  </span>
                )}
                <figcaption className="flex flex-col">
                  <span className="text-[16px] font-semibold">{t.name}</span>
                  <span className="text-[14px] text-muted">{[t.role, t.company].filter(Boolean).join(", ")}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
