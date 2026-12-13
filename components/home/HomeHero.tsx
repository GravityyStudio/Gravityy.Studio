import Link from "@/components/ui/SmartLink";
import { LogoIcon } from "@/components/ui/Logo";
import { getContent } from "@/lib/content";

/**
 * Hero: a black rounded panel under the fixed header. Behind it, soft orbs (one in the brand green) drift slowly under
 * a dot grid (CSS only; still under reduced motion). On it: the giant "Gravityy" wordmark rising from its mask, what we
 * do on the right, three promises (fixed price, timeline, aftercare), the intro, and a "Let's talk" card.
 */
export default async function HomeHero() {
  const facts = ["Get a custom quote", "Live in 6–8 weeks", "30 days of post-launch care"];
  return (
    <section id="top" aria-labelledby="hero-h" className="overflow-hidden pt-2">
      <div data-theme="dark" className="relative mx-2 overflow-hidden rounded-[var(--r-lg)] bg-black sm:mx-3">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="hero-orb left-[-15%] top-[-30%] h-[80%] w-[70%] bg-[radial-gradient(closest-side,rgb(var(--brand-green)/0.28),transparent)]" />
          <span className="hero-orb right-[-20%] top-[10%] h-[90%] w-[75%] bg-[radial-gradient(closest-side,rgb(255_255_255/0.12),transparent)]" />
          <span className="hero-orb bottom-[-40%] left-[25%] h-[80%] w-[60%] bg-[radial-gradient(closest-side,rgb(var(--brand-green)/0.14),transparent)]" />
          <span className="hero-dots absolute inset-0" />
        </div>

        <div className="relative flex flex-col gap-10 px-5 pb-6 pt-[104px] sm:px-8 lg:px-12 lg:pb-8 lg:pt-[120px]">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <h1
              id="hero-h"
              className="text-[clamp(56px,calc(25vw-16px),240px)] font-semibold leading-[1.04] tracking-[-0.035em] lg:col-span-8 lg:text-[min(13.4vw,240px)]"
            >
              {/* "Studio" at ~0.76 of "Gravityy", its right edge under the end of "Gravityy" */}
              <span className="inline-flex flex-col items-end">
                <span className="hero-line">
                  <span>Gravityy</span>
                </span>
                <span className="hero-line -mt-[0.06em] text-[0.76em] leading-[1.04]">
                  <span>Studio</span>
                </span>
              </span>
              <span className="sr-only">: websites and apps that convert</span>
            </h1>
            <p className="max-w-[24ch] text-[clamp(20px,1.9vw,26px)] font-medium leading-[1.2] tracking-[-0.02em] lg:col-span-4 lg:pb-[2%]">
              We design, engineer and automate websites, apps and growth systems for ambitious brands.
            </p>
          </div>

          <ul className="flex flex-wrap gap-x-10 gap-y-2 text-[clamp(17px,1.6vw,22px)] font-medium tracking-[-0.02em]">
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <p className="max-w-[46ch] text-[clamp(18px,1.6vw,22px)] leading-[1.3] tracking-[-0.01em] lg:col-span-7">
              Websites and apps that win customers. <span className="text-muted">Automation that runs the rest.</span>
            </p>
            <div className="flex items-stretch gap-2 justify-self-start rounded-[var(--r-lg)] bg-white p-2 text-[rgb(var(--ink))] lg:col-span-5 lg:justify-self-end">
              <span
                aria-hidden="true"
                className="grid w-[88px] place-items-center rounded-[calc(var(--r-lg)-6px)] bg-[rgb(var(--ink))] text-white sm:w-[104px]"
              >
                <LogoIcon className="h-10 w-auto" />
              </span>
              <div className="flex flex-col justify-between gap-4 py-2 pl-2 pr-3">
                <p className="text-[13px] leading-tight text-[rgb(var(--ink)/0.65)]">
                  Free website audit
                  <span className="mt-1 block text-[20px] font-semibold tracking-[-0.02em] text-[rgb(var(--ink))]">Have a project?</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/book"
                    className="inline-flex min-h-[44px] items-center gap-3 rounded-pill bg-[rgb(var(--ink))] pl-5 pr-4 text-[15px] font-medium text-white transition-colors hover:bg-[rgb(var(--brand-green))] hover:text-[rgb(var(--ink))]"
                  >
                    Let&rsquo;s talk <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                  </Link>
                  <Link href="/contact#audit" className="inline-flex min-h-[44px] items-center px-2 text-[15px] font-medium underline-offset-4 hover:underline">
                    Get the audit
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
