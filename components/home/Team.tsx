import type { ReactNode } from "react";
import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";

// Real people only, from the CMS (Admin → Content → Team). Never placeholders.
export type Member = {
  name: string;
  role: string;
  photo: string;
  alt: string;
  linkedin: string;
};

/**
 * Our team (light section): tall rounded portraits in a staggered grid (every other column drops on desktop),
 * monochrome until hovered or focused, with the name and role underneath; a LinkedIn link when there is one.
 * Home shows the first four and links to /team; the section is hidden while the list is empty, and the /team page
 * passes `empty` to explain instead.
 */
export default async function Team({ limit = 0, empty, title = "Our team" }: { limit?: number; empty?: ReactNode; title?: string }) {
  const all = ((await getContent()).team as Member[]).filter((m) => m.name && m.role);
  const list = limit ? all.slice(0, limit) : all;
  if (!list.length) return empty ?? null;
  return (
    <section id="team" data-theme="light" aria-labelledby="team-h" className="py-section">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <p data-reveal className="text-[14px] text-muted lg:col-span-2">
            The studio
          </p>
          <h2 id="team-h" data-split="scroll" className="display-sm lg:col-span-7">
            {title}
          </h2>
          {limit > 0 && all.length > limit && (
            <Link href="/team" className="arrow-link inline-flex min-h-[44px] items-center text-[15px] font-medium lg:col-span-3 lg:justify-self-end">
              Meet everyone{" "}
              <span aria-hidden="true" className="arrow ml-1">
                ↗
              </span>
            </Link>
          )}
        </div>
        <ul data-stagger className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {list.map((p, i) => (
            <li key={p.name} className="group">
              {/* the column offset sits on an inner box: the reveal animates the li's own transform */}
              <div className={i % 2 ? "lg:translate-y-16" : ""}>
                <div className="aspect-[3/4] overflow-hidden rounded-[var(--r-lg)] bg-raised">
                  {p.photo && (
                    // eslint-disable-next-line @next/next/no-img-element -- CMS portrait URL (Supabase Storage or /public)
                    <img
                      src={p.photo}
                      alt={p.alt || `${p.name}, ${p.role}`}
                      loading="lazy"
                      className="h-full w-full object-cover grayscale transition-[filter,transform] duration-700 [transition-timing-function:var(--ease-out)] group-focus-within:grayscale-0 group-hover:scale-[1.04] group-hover:grayscale-0"
                    />
                  )}
                </div>
                <p className="mt-4 text-[clamp(18px,1.6vw,22px)] font-semibold tracking-[-0.02em]">{p.name}</p>
                <p className="text-[15px] text-muted">{p.role}</p>
                {p.linkedin && (
                  <a
                    href={p.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="arrow-link mt-1 inline-flex min-h-[44px] items-center text-[14px] font-medium"
                  >
                    LinkedIn{" "}
                    <span aria-hidden="true" className="arrow ml-1">
                      ↗
                    </span>
                    <span className="sr-only"> profile of {p.name} (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
