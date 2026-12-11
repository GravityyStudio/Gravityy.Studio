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

/**
 * Hero: a framed photo panel (the fixed header sits in the frame's top strip) with the headline, two actions, a slow
 * badge and, on wide screens, the core services. Under it, three quiet cards with the real promises: price from the
 * plan rows (left out while it is a placeholder), timeline and aftercare.
 */
export default async function HomeHero() {
  const { services, plans } = await getContent();
  const list = SERVICES.map((id) => services.find((s) => s.id === id)).filter((s) => s !== undefined);
  const build = plans.find((p) => p.id === "build-in" && p.active);
  const from = build && !isPlaceholderPrice(build) ? formatMinor(build.amount_minor, build.currency) : null;
  const cards = [
    from ? { big: from, label: "Websites from, + GST" } : null,
    { big: "6–8 weeks", label: "From kickoff to launch", accent: true },
    { big: "30 days", label: "Post-launch care, included", star: true },
  ].filter((c) => c !== null);

  return (
    <section id="top" aria-labelledby="hero-h" className="px-2 pt-2 sm:px-3">
      <div className="rounded-[calc(var(--r-lg)+8px)] bg-[rgb(var(--surface))] p-2 pt-[72px] sm:p-3 sm:pt-[80px]">
        <div
          data-theme="dark"
          className="relative isolate flex min-h-[min(640px,calc(100svh-96px))] flex-col overflow-hidden rounded-[var(--r-lg)] text-white md:min-h-[600px] lg:min-h-[max(600px,calc(100svh-120px))]"
        >
          <Image src={desk} alt="" priority placeholder="blur" sizes="100vw" className="-z-20 object-cover object-[62%_center]" fill />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.9),rgb(0_0_0/0.5)_50%,rgb(0_0_0/0.2)),linear-gradient(to_right,rgb(0_0_0/0.5),transparent_70%)]"
          />

          <div
            aria-hidden="true"
            className="spin-badge absolute right-5 top-5 grid h-[84px] w-[84px] place-items-center rounded-full sm:right-8 sm:top-8 sm:h-[112px] sm:w-[112px] lg:right-12 lg:top-12"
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

          <div className="mt-auto grid gap-10 p-5 pb-6 sm:p-8 lg:grid-cols-12 lg:items-end lg:p-12">
            <div className="lg:col-span-9">
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70 sm:text-[12px]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--brand-green))]" />
                Gravityy Studio · India, worldwide
              </p>
              <h1 id="hero-h" className="mt-4 max-w-[14ch] text-[clamp(42px,8.2vw,120px)] font-medium leading-[0.98] tracking-[-0.045em]">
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

            {list.length > 0 && (
              <nav aria-label="Core services" className="hidden lg:col-span-3 lg:block">
                <ul className="border-t border-white/20">
                  {list.map((s) => (
                    <li key={s.id} className="border-b border-white/20">
                      <Link
                        href={`/services/${s.id}`}
                        className="group flex min-h-[48px] items-center justify-between text-[15px] text-white/80 transition-colors hover:text-white"
                      >
                        {s.name}
                        <ArrowUpRight size={16} aria-hidden="true" className="opacity-50 transition-opacity group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>

        <ul className="mt-2 grid gap-2 sm:mt-3 sm:gap-3 md:grid-cols-3">
          {cards.map((c) => (
            <li key={c.big} className="relative">
              <div
                className={`flex h-full flex-col justify-end gap-2 rounded-[22px] p-6 sm:p-7 md:pt-16 ${
                  "accent" in c ? "bg-[rgb(var(--brand-green))] text-[rgb(var(--ink))]" : "border border-[rgb(var(--line-strong))] text-[rgb(var(--fg))]"
                } ${"star" in c ? "notch-card pt-16" : ""}`}
              >
                <p className="text-[clamp(30px,3vw,46px)] font-medium leading-none tracking-[-0.04em]">{c.big}</p>
                <p className="text-[14px] opacity-70">{c.label}</p>
              </div>
              {"star" in c && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 grid h-[52px] w-[52px] place-items-center rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--brand-green))]"
                >
                  <Star className="h-5 w-5" />
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
