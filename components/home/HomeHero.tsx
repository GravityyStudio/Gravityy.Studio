import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import { getContent } from "@/lib/content";
import { formatMinor, isPlaceholderPrice } from "@/lib/billing";
import { posterIfAny } from "@/lib/casePosters";
import centre from "@/public/hero/hero-centre.png";
import { ArrowRight, ArrowUpRight, Code2, Zap } from "lucide-react";

// Centrepiece: generated for Gravityy Studio with Google Flow (Nano Banana Pro), background removed.
const v = (o: Record<string, string>) => o as CSSProperties;
const EYEBROW = "font-mono text-[11px] uppercase tracking-[0.28em] text-white/70 sm:text-[12px]";
const WORD = "block text-[clamp(64px,19vw,104px)] font-medium leading-[0.85] tracking-[-0.06em] md:text-[clamp(96px,12.5vw,200px)]";

/**
 * Hero: a dark rounded panel with two big headline words on either side, a floating centrepiece that breaks out of
 * the panel's bottom edge into a white strip, a free-audit card, a fan of real project screenshots, and a strip
 * below with the pitch, the main action on a trapezoid card, and the price and aftercare from the site's own data.
 */
export default async function HomeHero() {
  const { plans, cases } = await getContent();
  const build = plans.find((p) => p.id === "build-in" && p.active);
  const from = build && !isPlaceholderPrice(build) ? formatMinor(build.amount_minor, build.currency) : null;
  const fan = cases
    .map((c) => ({ c, img: posterIfAny(c.slug) }))
    .filter((x) => x.img)
    .slice(0, 3)
    .reverse();

  return (
    <section id="top" aria-labelledby="hero-h" className="px-2 pt-2 sm:px-3">
      <div className="rounded-[calc(var(--r-lg)+8px)] bg-[rgb(var(--surface))] p-2 pt-[72px] sm:p-3 sm:pt-[80px]">
        <div className="relative">
          {/* the panel */}
          <div
            data-theme="dark"
            className="relative isolate h-[500px] sm:h-[560px] overflow-hidden rounded-[var(--r-lg)] bg-[rgb(var(--ink))] text-white md:h-[min(640px,calc(100svh-300px))] md:min-h-[520px]"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              <span className="hero-grid absolute inset-0" />
              <span className="hero-scan absolute inset-x-0 top-0" />
              <span className="hero-orb left-[15%] top-[30%] h-[80%] w-[70%] bg-[radial-gradient(closest-side,rgb(var(--brand-green)/0.22),transparent)]" />
              <span className="hero-orb right-[-15%] top-[-25%] h-[60%] w-[45%] bg-[radial-gradient(closest-side,rgb(var(--brand-green)/0.12),transparent)]" />
              <span className="absolute inset-x-0 top-[18%] select-none text-center text-[24vw] font-semibold leading-none tracking-[-0.06em] text-white/[0.03]">
                gravityy
              </span>
            </div>

            <h1 id="hero-h">
              <span className="sr-only">Gravityy Studio: websites &amp; apps that convert</span>
              <span
                aria-hidden="true"
                className="hero-in absolute left-5 top-6 sm:left-8 sm:top-8 lg:left-12 lg:top-[11%]"
                style={v({ "--x": "-40px", "--y": "0px" })}
              >
                <span className={EYEBROW}>Websites &amp; apps.</span>
                <span className={`${WORD} mt-2`}>BUILD</span>
              </span>
              <span
                aria-hidden="true"
                className="hero-in absolute right-5 top-[148px] text-right sm:right-8 sm:top-[170px] md:top-[38%] lg:right-12"
                style={v({ "--x": "40px", "--y": "0px", "--d": "0.12s" })}
              >
                <span className={EYEBROW}>That convert.</span>
                <span className={`${WORD} mt-2 text-[rgb(var(--brand-green))]`}>GROW</span>
              </span>
            </h1>

            {/* free audit card */}
            <Link
              href="/contact#audit"
              className="hero-in group absolute bottom-10 left-12 hidden w-[200px] rounded-[20px] border border-white/15 bg-white/[0.07] p-3 backdrop-blur-md transition-colors hover:border-[rgb(var(--brand-green)/0.6)] lg:block xl:left-16"
              style={v({ "--d": "0.4s" })}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="text-[19px] font-medium leading-[1.05]">
                  Free
                  <br />
                  <em className="not-italic text-[rgb(var(--brand-green))]">audit</em>
                </span>
                <span className="text-right text-[11px] leading-tight text-white/60">
                  Speed, SEO
                  <br />& UX check
                </span>
              </span>
              <span aria-hidden="true" className="mt-3 block text-[56px] font-medium leading-none tracking-[-0.05em] text-white/15">
                01
              </span>
              <span className="mt-3 flex items-center justify-between">
                <LogoIcon className="h-5 w-auto text-white" />
                <span className="rounded-pill bg-white px-3.5 py-1.5 text-[12px] font-medium text-[rgb(var(--ink))] transition-colors group-hover:bg-[rgb(var(--brand-green))]">
                  Get it
                </span>
              </span>
            </Link>

            {/* fan of real project screenshots */}
            {fan.length > 0 && (
              <Link href="/work" aria-label="See our work" className="hero-fans absolute right-16 top-10 hidden h-[150px] w-[200px] xl:block">
                {fan.map(({ c, img }, i) => (
                  <span
                    key={c.slug}
                    className="hero-fan absolute inset-0 overflow-hidden rounded-[14px] border-[3px] border-white/90 bg-white shadow-[0_18px_40px_rgb(0_0_0/0.45)]"
                    style={v({ "--r": `${(fan.length - 1 - i) * 9}deg`, "--d": `${0.3 + i * 0.12}s` })}
                  >
                    <Image src={img!} alt="" fill sizes="200px" className="object-cover object-top" />
                    {i === fan.length - 1 && (
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-6 text-[12px] font-medium text-white">
                        Our work <ArrowUpRight size={12} aria-hidden="true" className="inline" />
                      </span>
                    )}
                  </span>
                ))}
              </Link>
            )}
          </div>

          {/* centrepiece, breaking out of the panel's bottom edge */}
          <div className="pointer-events-none absolute bottom-[-92px] left-1/2 z-10 w-[min(88vw,400px)] -translate-x-1/2 sm:bottom-[-110px] md:w-[min(40vw,460px)] lg:bottom-[-130px]">
            <div className="hero-parallax">
              <div className="hero-in" style={v({ "--y": "60px", "--d": "0.2s" })}>
                <div className="hero-float" style={v({ "--fd": "1.2s" })}>
                  <Image
                    src={centre}
                    alt=""
                    priority
                    sizes="(min-width: 768px) 460px, 88vw"
                    className="h-auto w-full drop-shadow-[0_30px_40px_rgb(0_0_0/0.35)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* the strip */}
        <div className="relative grid gap-6 px-3 pb-4 pt-[120px] sm:px-5 sm:pt-[140px] lg:grid-cols-[1fr_1.25fr_1fr] lg:items-end lg:gap-4 lg:pt-10 lg:px-8">
          <div className="order-2 lg:order-1">
            <div className="flex gap-2" aria-hidden="true">
              {[Code2, Zap].map((Icon, i) => (
                <span key={i} className="grid h-11 w-11 place-items-center rounded-full border border-[rgb(var(--line-strong))] text-[rgb(var(--fg))]">
                  <Icon size={18} />
                </span>
              ))}
            </div>
            <p className="mt-4 max-w-[30ch] text-[17px] leading-[1.4] text-[rgb(var(--fg))]">
              Websites, apps and automation that turn visitors into customers.
            </p>
            <Link
              href="/services"
              className="group mt-3 inline-flex min-h-[44px] items-center gap-2 font-mono text-[12px] uppercase tracking-[0.14em] text-[rgb(var(--fg))] underline underline-offset-4"
            >
              Explore services <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="relative z-20 order-1 mx-auto w-full max-w-[560px] lg:order-2 lg:-mt-10 lg:max-w-none xl:-mt-24">
            <Link
              href="/contact#project"
              className="group absolute left-1/2 top-0 z-20 inline-flex min-h-[52px] -translate-x-1/2 -translate-y-1/2 items-center gap-3 whitespace-nowrap rounded-pill bg-[rgb(var(--ink))] py-1.5 pl-6 pr-1.5 font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-white shadow-[0_12px_30px_rgb(0_0_0/0.25)]"
            >
              Start a project
              <span
                aria-hidden="true"
                className="grid h-10 w-10 place-items-center rounded-full bg-[rgb(var(--brand-green))] text-[rgb(var(--ink))] transition-transform group-hover:rotate-[-45deg]"
              >
                <ArrowRight size={18} />
              </span>
            </Link>
            <div className="hero-trap bg-[rgb(var(--ink))] p-[3px] pt-0">
              <div className="hero-trap bg-[rgb(var(--surface)/0.82)] px-[12%] pb-8 pt-12 text-center backdrop-blur-xl">
                <p className="text-[clamp(22px,2vw,28px)] font-medium tracking-[-0.03em] text-[rgb(var(--fg))]">
                  Fixed price, live in <span className="whitespace-nowrap">6–8 weeks</span>
                </p>
                <p className="mx-auto mt-3 max-w-[44ch] text-[15px] leading-[1.5] text-[rgb(var(--fg)/0.7)]">
                  We design, engineer and automate websites, apps and growth systems for ambitious brands.
                </p>
              </div>
            </div>
          </div>

          <dl className="order-3 grid grid-cols-2 gap-4 lg:grid-cols-1 lg:justify-items-end lg:text-right">
            {from && (
              <div>
                <dt className="text-[13px] text-[rgb(var(--fg)/0.6)]">Websites from</dt>
                <dd className="text-[clamp(28px,2.6vw,38px)] font-medium leading-none tracking-[-0.04em] text-[rgb(var(--fg))]">
                  {from}
                  <span className="ml-1 text-[14px] font-normal text-[rgb(var(--fg)/0.55)]">+ GST</span>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-[13px] text-[rgb(var(--fg)/0.6)]">Post-launch care</dt>
              <dd className="text-[clamp(28px,2.6vw,38px)] font-medium leading-none tracking-[-0.04em] text-[rgb(var(--fg))]">
                30 days<span className="ml-1 text-[14px] font-normal text-[rgb(var(--fg)/0.55)]">included</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
