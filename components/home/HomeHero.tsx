import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import { getContent } from "@/lib/content";
import { formatMinor, isPlaceholderPrice } from "@/lib/billing";
import desk from "@/public/hero/studio-desk.jpg";
import { ArrowUpRight } from "lucide-react";

// Photo: "Silver iMac on brown wooden table" by Faizur Rehman, Unsplash License (free for commercial use, no
// attribution required): https://unsplash.com/photos/yapBRdPWxik
const TAGS = ["web", "app", "mobile", "auto", "uiux", "seo"];
const STAR = "M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z";

/** Four-point star used on the badge and the notched card. */
const Star = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path d={STAR} fill="currentColor" />
  </svg>
);

/**
 * Hero: a framed photo panel (the fixed header sits in the frame's top strip). On the photo: service tags with an
 * offset outline, a spinning badge, the headline with the logo inline, the CTAs and a corner-cut "free audit" card.
 * Under it, pastel cards with the real promises: price from the plan rows, timeline and aftercare.
 */
export default async function HomeHero() {
  const { services, plans } = await getContent();
  const tags = TAGS.map((id) => services.find((s) => s.id === id)).filter((s) => s !== undefined);
  const build = plans.find((p) => p.id === "build-in" && p.active);
  const from = build && !isPlaceholderPrice(build) ? formatMinor(build.amount_minor, build.currency) : null;

  return (
    <section id="top" aria-labelledby="hero-h" className="px-2 pt-2 sm:px-3">
      <div className="rounded-[calc(var(--r-lg)+8px)] bg-[rgb(var(--surface))] p-2 pt-[76px] sm:p-3 sm:pt-[80px]">
        {/* photo panel */}
        <div
          data-theme="dark"
          className="relative isolate flex min-h-[600px] flex-col overflow-hidden rounded-[var(--r-lg)] text-white lg:min-h-[calc(100svh-120px)]"
        >
          <Image src={desk} alt="" priority placeholder="blur" sizes="100vw" className="-z-20 object-cover object-[60%_center]" fill />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.9),rgb(0_0_0/0.55)_55%,rgb(0_0_0/0.25)),linear-gradient(to_right,rgb(0_0_0/0.55),transparent_65%)]"
          />

          <div className="flex items-start justify-between gap-6 p-5 sm:p-8 lg:p-10">
            <ul aria-label="What we build" className="flex max-w-[560px] flex-wrap gap-x-3 gap-y-3 max-sm:hidden">
              {tags.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/services/${s.id}`}
                    className="tag-offset inline-flex min-h-[36px] items-center rounded-[10px] bg-black/30 px-3 text-[14px] backdrop-blur-sm transition-colors hover:bg-[rgb(var(--brand-green))] hover:text-[rgb(var(--ink))]"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div aria-hidden="true" className="spin-badge ml-auto grid h-[104px] w-[104px] shrink-0 place-items-center rounded-full sm:h-[128px] sm:w-[128px]">
              <svg viewBox="0 0 100 100" className="spin-text absolute h-full w-full">
                <defs>
                  <path id="badge-ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                </defs>
                <text className="fill-[rgb(var(--ink))] text-[9.6px] font-semibold uppercase tracking-[0.18em]">
                  <textPath href="#badge-ring">Fixed price · Live in 6–8 weeks ·</textPath>
                </text>
              </svg>
              <Star className="h-7 w-7 text-[rgb(var(--ink))]" />
            </div>
          </div>

          <div className="mt-auto grid gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:items-end lg:p-10">
            <div className="lg:col-span-8">
              <p className="text-[15px] font-medium text-white/75">Gravityy Studio · India, working worldwide</p>
              <h1 id="hero-h" className="mt-3 text-[clamp(44px,7vw,112px)] font-medium leading-[0.98] tracking-[-0.045em]">
                <span className="sr-only">Gravityy Studio: </span>
                Websites &amp; apps{" "}
                <span
                  aria-hidden="true"
                  className="inline-grid h-[0.72em] w-[1.15em] translate-y-[0.06em] place-items-center rounded-pill bg-[rgb(var(--brand-green))] align-baseline text-[rgb(var(--ink))]"
                >
                  <LogoIcon className="h-[0.42em] w-auto" />
                </span>{" "}
                that convert
              </h1>
              <p className="mt-5 max-w-[46ch] text-[clamp(17px,1.5vw,20px)] leading-[1.4] text-white/85">
                We design, engineer and automate websites, apps and growth systems for ambitious brands.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Link
                    href="/contact#project"
                    className="inline-flex min-h-[48px] items-center rounded-pill bg-white px-6 text-[16px] font-medium text-[rgb(var(--ink))] transition-colors hover:bg-[rgb(var(--brand-green))]"
                  >
                    Let&rsquo;s talk
                  </Link>
                  <Link
                    href="/contact#project"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="grid h-12 w-12 place-items-center rounded-full bg-white text-[rgb(var(--ink))] transition-colors hover:bg-[rgb(var(--brand-green))]"
                  >
                    <ArrowUpRight size={20} />
                  </Link>
                </span>
                <Link href="/contact#audit" className="inline-flex min-h-[48px] items-center px-3 text-[16px] font-medium underline-offset-4 hover:underline">
                  Get the audit
                </Link>
              </div>
            </div>

            {/* corner-cut card, like an app tile */}
            <Link
              href="/contact#audit"
              className="cut-corner group hidden max-w-[300px] justify-self-end bg-white p-6 text-[rgb(var(--ink))] lg:col-span-4 lg:block"
            >
              <span className="text-[13px] font-medium text-[rgb(var(--ink)/0.6)]">Free, in minutes</span>
              <span className="mt-1 block text-[26px] font-medium leading-[1.05] tracking-[-0.03em]">Website audit</span>
              <span className="mt-3 block text-[14px] leading-snug text-[rgb(var(--ink)/0.7)]">
                Speed, Core Web Vitals, accessibility and SEO checks, emailed as a report.
              </span>
              <span className="mt-5 inline-flex items-center gap-2 rounded-pill bg-[rgb(var(--ink))] px-4 py-2 text-[14px] font-medium text-white transition-colors group-hover:bg-[rgb(var(--brand-green))] group-hover:text-[rgb(var(--ink))]">
                Send your URL <ArrowUpRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>

        {/* pastel promise cards */}
        <ul className="mt-2 grid gap-2 text-[rgb(var(--ink))] sm:mt-3 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          <li className="flex flex-col justify-between gap-6 rounded-[22px] border border-[rgb(var(--line-strong))] p-6 text-[rgb(var(--fg))]">
            <p className="text-[19px] leading-[1.3] tracking-[-0.01em]">Websites and apps that win customers. Automation that runs the rest.</p>
            <Link href="/services" className="arrow-link inline-flex min-h-[44px] items-center text-[15px] font-medium underline-offset-4 hover:underline">
              All services
            </Link>
          </li>
          {from && (
            <li className="flex flex-col justify-between gap-5 rounded-[22px] bg-[#BFE0FF] p-6">
              <div>
                <p className="text-[clamp(36px,3.4vw,52px)] font-medium leading-none tracking-[-0.04em]">{from}</p>
                <p className="mt-2 text-[15px]">Websites from, + GST. Fixed before we start.</p>
              </div>
              <div aria-hidden="true" className="flex h-12 items-end gap-[6px]">
                {[40, 70, 52, 88, 60, 100, 74, 92].map((h, i) => (
                  <span key={i} className="w-[7px] rounded-full bg-[rgb(var(--ink))]" style={{ height: `${h}%` }} />
                ))}
              </div>
            </li>
          )}
          <li className="flex flex-col justify-between gap-5 rounded-[22px] bg-[rgb(var(--brand-green))] p-6">
            <p className="text-[15px] font-medium">Kickoff to launch</p>
            <p className="text-[clamp(36px,3.4vw,52px)] font-medium leading-none tracking-[-0.04em]">6–8 weeks</p>
          </li>
          <li className="relative">
            <div className="notch-card flex h-full flex-col justify-between gap-5 rounded-[22px] bg-[#F2D4FF] p-6 pt-16">
              <p className="text-[clamp(36px,3.4vw,52px)] font-medium leading-none tracking-[-0.04em]">30 days</p>
              <p className="text-[15px]">Post-launch care, included with every build.</p>
            </div>
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 grid h-[52px] w-[52px] place-items-center rounded-full bg-[rgb(var(--ink))] text-[rgb(var(--brand-green))]"
            >
              <Star className="h-5 w-5" />
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
