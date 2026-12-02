import AuditForm from "../AuditForm";

/**
 * Hero: the oversized headline (one of the page's two signature moments) across the full width, then the supporting
 * line beside the free-audit form, which stays above the fold on desktop. The headline and the supporting line are
 * static (either can be the LCP, and Chrome records LCP only after an element's animation ends); only the small line
 * and the form rise in once on load.
 */
export default function HomeHero() {
  return (
    <section id="top" aria-labelledby="hero-h" className="bg-bg pb-section pt-[104px] tab:pt-[112px]">
      <div className="container-x">
        <p className="hero-in text-[16px] text-muted">Digital studio in India, working worldwide</p>
        <h1 id="hero-h" className="mt-4 font-display text-[clamp(48px,9vw,128px)] font-[850] leading-[0.92] tracking-[-0.045em]">
          Websites and apps <br className="hidden tab:block" />
          that convert.
        </h1>
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-x-8">
          <p className="max-w-[40ch] text-[20px] leading-[32px] text-muted lg:col-span-5">
            We design, build and automate websites, apps and the systems behind them, for founders and growing teams. Send us your site and get a free audit by
            email in minutes.
          </p>
          <div className="hero-in lg:col-span-6 lg:col-start-7" style={{ animationDelay: "120ms" }}>
            <AuditForm />
          </div>
        </div>
      </div>
    </section>
  );
}
