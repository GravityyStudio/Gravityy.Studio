import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import { getContent } from "@/lib/content";
import { formatMinor, isPlaceholderPrice } from "@/lib/billing";
import desk from "@/public/hero/studio-desk.jpg";
import { ArrowUpRight } from "lucide-react";

// Photo: "Silver iMac on brown wooden table" by Faizur Rehman, Unsplash License (free for commercial use, no
// attribution required): https://unsplash.com/photos/yapBRdPWxik
const SERVICES = ["web", "app", "mobile", "auto"];
const STAR = "M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z";
const Star = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path d={STAR} fill="currentColor" />
  </svg>
);
const GLASS = "border border-white/15 bg-white/[0.08] text-white backdrop-blur-md";
const BIG = "text-[clamp(26px,2.6vw,40px)] font-medium leading-none tracking-[-0.04em]";

/**
 * Hero: a framed photo panel (the fixed header sits in the frame's top strip). Behind: the photo drifts and zooms
 * slowly, green light wanders over a faint grid and a scan line sweeps down. In front: the headline, two actions, a
 * turning badge and a grid of cards (price from the plan rows, left out while it is a placeholder; timeline;
 * aftercare; core services) that rise in one after another, then float.
 */
export default async function HomeHero() {
  const { services, plans } = await getContent();
  const list = SERVICES.map((id) => services.find((s) => s.id === id)).filter((s) => s !== undefined);
  const build = plans.find((p) => p.id === "build-in" && p.active);
  const from = build && !isPlaceholderPrice(build) ? formatMinor(build.amount_minor, build.currency) : null;

  const cards: { key: string; cls: string; body: ReactNode; wide?: boolean }[] = [];
  if (from)
    cards.push({
      key: "price",
      cls: GLASS,
      body: (
        <>
          <p className="text-[13px] text-white/65">Websites from</p>
          <p className={`mt-auto ${BIG}`}>{from}</p>
          <p className="mt-1.5 text-[13px] text-white/65">+ GST, fixed before we start</p>
        </>
      ),
    });
  cards.push({
    key: "weeks",
    cls: "bg-[rgb(var(--brand-green))] text-[rgb(var(--ink))]",
    body: (
      <>
        <p className="text-[13px] opacity-70">Kickoff to launch</p>
        <p className={`mt-auto ${BIG}`}>6–8 weeks</p>
      </>
    ),
  });
  cards.push({
    key: "care",
    wide: !!from, // phones: full width when the price card pairs with the timeline
    cls: `${GLASS} notch-card pt-14`,
    body: (
      <>
        <p className={`mt-auto ${BIG}`}>30 days</p>
        <p className="mt-1.5 text-[13px] text-white/65">Post-launch care, included</p>
      </>
    ),
  });
  if (list.length)
    cards.push({
      key: "services",
      wide: true,
      cls: GLASS,
      body: (
        <>
          <p className="text-[13px] text-white/65">What we build</p>
          <ul className="mt-2">
            {list.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/services/${s.id}`}
                  className="group flex min-h-[32px] items-center justify-between gap-2 text-[14px] text-white/85 hover:text-white"
                >
                  {s.name}
                  <ArrowUpRight size={14} aria-hidden="true" className="shrink-0 opacity-50 transition-opacity group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ),
    });

  return (
    <section id="top" aria-labelledby="hero-h" className="px-2 pt-2 sm:px-3">
      <div className="rounded-[calc(var(--r-lg)+8px)] bg-[rgb(var(--surface))] p-2 pt-[72px] sm:p-3 sm:pt-[80px]">
        <div
          data-theme="dark"
          className="relative isolate flex min-h-[calc(100svh-96px)] flex-col overflow-hidden rounded-[var(--r-lg)] text-white lg:min-h-[max(640px,calc(100svh-104px))]"
        >
          {/* background motion */}
          <div aria-hidden="true" className="absolute inset-0 -z-20 overflow-hidden">
            <Image src={desk} alt="" priority placeholder="blur" sizes="100vw" fill className="hero-drift object-cover object-[62%_center]" />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.9),rgb(0_0_0/0.55)_50%,rgb(0_0_0/0.25)),linear-gradient(to_right,rgb(0_0_0/0.55),transparent_70%)]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <span className="hero-grid absolute inset-0" />
            <span className="hero-scan absolute inset-x-0 top-0" />
            <span className="hero-orb left-[-10%] top-[-20%] h-[70%] w-[55%] bg-[radial-gradient(closest-side,rgb(var(--brand-green)/0.22),transparent)] mix-blend-screen" />
            <span className="hero-orb bottom-[-30%] right-[-10%] h-[80%] w-[60%] bg-[radial-gradient(closest-side,rgb(var(--brand-green)/0.16),transparent)] mix-blend-screen" />
          </div>

          <div
            aria-hidden="true"
            className="spin-badge absolute right-4 top-4 grid h-[76px] w-[76px] place-items-center rounded-full sm:right-8 sm:top-8 sm:h-[104px] sm:w-[104px] lg:right-12 lg:top-12"
          >
            <svg viewBox="0 0 100 100" className="spin-text absolute h-full w-full">
              <defs>
                <path id="badge-ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
              </defs>
              <text className="fill-[rgb(var(--ink))] text-[9.6px] font-semibold uppercase tracking-[0.18em]">
                <textPath href="#badge-ring">Fixed price · Live in 6–8 weeks ·</textPath>
              </text>
            </svg>
            <Star className="h-5 w-5 text-[rgb(var(--ink))] sm:h-6 sm:w-6" />
          </div>

          <div className="mt-auto grid gap-8 p-4 pb-5 pt-28 sm:p-8 sm:pt-36 lg:gap-10 lg:p-12 xl:grid-cols-12 xl:items-end">
            <div className="xl:col-span-7">
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70 sm:text-[12px]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--brand-green))]" />
                Gravityy Studio · India, worldwide
              </p>
              <h1
                id="hero-h"
                className="mt-4 max-w-[14ch] text-[clamp(40px,8vw,72px)] font-medium leading-[0.98] tracking-[-0.045em] lg:text-[clamp(56px,5.6vw,104px)]"
              >
                <span className="sr-only">Gravityy Studio: </span>
                Websites &amp; apps{" "}
                <span
                  aria-hidden="true"
                  className="inline-grid h-[0.7em] w-[1.1em] translate-y-[0.05em] place-items-center rounded-pill bg-[rgb(var(--brand-green))] align-baseline text-[rgb(var(--ink))]"
                >
                  <LogoIcon className="h-[0.38em] w-auto" />
                </span>{" "}
                that convert
              </h1>
              <p className="mt-5 max-w-[42ch] text-[clamp(16px,1.4vw,19px)] leading-[1.5] text-white/75">
                We design, engineer and automate websites, apps and growth systems for ambitious brands.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-3">
                <Link
                  href="/contact#project"
                  className="group inline-flex min-h-[48px] items-center gap-3 rounded-pill bg-white py-1.5 pl-6 pr-1.5 text-[15px] font-medium text-[rgb(var(--ink))] transition-colors hover:bg-[rgb(var(--brand-green))]"
                >
                  Let&rsquo;s talk
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 place-items-center rounded-full bg-[rgb(var(--ink))] text-white transition-transform group-hover:rotate-45"
                  >
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
                <Link
                  href="/contact#audit"
                  className="inline-flex min-h-[48px] items-center px-4 text-[15px] font-medium text-white/90 underline-offset-4 hover:underline"
                >
                  Get the audit
                </Link>
              </div>
            </div>

            <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4 xl:col-span-5 xl:grid-cols-2">
              {cards.map((c, i) => (
                <li
                  key={c.key}
                  style={{ "--d": `${0.25 + i * 0.12}s` } as CSSProperties}
                  className={`hero-card relative [&:last-child:nth-child(odd)]:col-span-2 ${c.wide ? "max-sm:col-span-2" : ""}`}
                >
                  <div className={`flex h-full min-h-[132px] flex-col rounded-[20px] p-4 sm:p-5 ${c.cls}`}>{c.body}</div>
                  {c.key === "care" && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 grid h-[52px] w-[52px] place-items-center rounded-full bg-[rgb(var(--brand-green))] text-[rgb(var(--ink))]"
                    >
                      <Star className="h-5 w-5" />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
