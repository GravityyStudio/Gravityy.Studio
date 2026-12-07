import type { ReactNode } from "react";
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
 * Our team: one white rounded panel. Left: the heading, a "join us" note with an Apply pill and a line about how the
 * team works. Right (below on phones): the portraits in a two-column grid. Hovering or focusing a portrait slides the
 * name and role up over it; on touch screens they are always shown. Hidden while the list is empty; the /team page
 * passes `empty` to explain instead.
 */
export default async function Team({ limit = 0, empty, title = "Our team," }: { limit?: number; empty?: ReactNode; title?: string }) {
  const { team, site } = await getContent();
  const all = (team as Member[]).filter((m) => m.name && m.role);
  const list = limit ? all.slice(0, limit) : all;
  if (!list.length) return empty ?? null;
  const apply = `mailto:${site.email}?subject=${encodeURIComponent("Joining Gravityy Studio")}`;
  return (
    <section id="team" data-theme="light" aria-labelledby="team-h" className="py-section">
      <div className="container-x">
        <div className="grid gap-10 rounded-[var(--r-lg)] bg-surface p-5 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10">
          <div className="flex flex-col justify-between gap-10">
            <h2 id="team-h" className="text-[clamp(44px,5.4vw,80px)] font-semibold leading-[1] tracking-[-0.045em]">
              {title}
              <span className="block text-muted">your vision</span>
            </h2>
            <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
              <div data-reveal className="flex flex-col items-start gap-3">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em]">Join our mission</h3>
                <p className="max-w-[30ch] text-[16px] leading-[1.45] text-muted">
                  Designers, engineers and automation builders who like shipping real work: say hello.
                </p>
                <a
                  href={apply}
                  className="mt-2 inline-flex min-h-[44px] items-center gap-3 rounded-pill bg-fg pl-5 pr-4 text-[15px] font-medium text-bg transition-colors hover:bg-[rgb(var(--accent))] hover:text-[rgb(var(--ink))]"
                >
                  Apply now <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                </a>
              </div>
              <p data-reveal className="text-[clamp(18px,1.6vw,22px)] leading-[1.3] tracking-[-0.02em] text-muted">
                One team designs, builds and automates,{" "}
                <span className="text-fg">so you deal with the same people from the first call to the last release.</span>
              </p>
            </div>
          </div>

          <ul data-stagger className="grid grid-cols-2 gap-2 sm:gap-3">
            {list.map((p) => {
              const tile = (
                <>
                  {p.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- CMS portrait URL (Supabase Storage or /public)
                    <img
                      src={p.photo}
                      alt={p.alt || `${p.name}, ${p.role}`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 [transition-timing-function:var(--ease-out)] group-hover:scale-[1.05] group-focus-within:scale-[1.05]"
                    />
                  ) : (
                    <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-[clamp(32px,4vw,56px)] font-semibold text-muted">
                      {p.name
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                  )}
                  <span className="team-cap absolute inset-x-2 bottom-2 flex flex-col rounded-[calc(var(--r-lg)-8px)] bg-white/90 px-3 py-2 text-[rgb(var(--ink))] backdrop-blur sm:inset-x-3 sm:bottom-3 sm:px-4 sm:py-3">
                    <span className="text-[clamp(14px,1.3vw,18px)] font-semibold leading-tight tracking-[-0.02em]">{p.name}</span>
                    <span className="text-[12px] leading-snug text-[rgb(var(--ink)/0.65)] sm:text-[13px]">
                      {p.role}
                      {p.linkedin && <span className="sr-only">, LinkedIn profile (opens in a new tab)</span>}
                    </span>
                  </span>
                </>
              );
              const box = "group relative block aspect-[4/5] overflow-hidden rounded-[var(--r-lg)] bg-raised";
              return (
                <li key={p.name}>
                  {p.linkedin ? (
                    <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className={box}>
                      {tile}
                    </a>
                  ) : (
                    <figure tabIndex={0} className={box}>
                      {tile}
                    </figure>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
