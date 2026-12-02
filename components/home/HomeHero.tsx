import Link from "@/components/ui/SmartLink";
import HeroBall from "./HeroBall";

// Copy lives here rather than in the CMS `pages.home` entry so the live entry stays untouched until launch.
const SUB = "We design, build and automate websites, apps and the systems behind them, for founders and growing teams in India and worldwide.";

/**
 * The name as a monument. A tall inset frame on the left holds the one 3D moment (the ball that lands); the supporting
 * sentence, with its two links set in the text, sits in the right half (the one lime action is in the bar above); the name runs the full
 * width along the bottom, crossing the frame. The name and sentence are static (LCP candidates); only the frame moves.
 */
export default function HomeHero() {
  return (
    <section id="top" aria-labelledby="hero-h" className="relative flex min-h-[100svh] flex-col pt-[68px] lg:pt-[76px]">
      <div className="container-x grid flex-1 gap-8 pb-4 lg:grid-cols-12 lg:gap-x-8 lg:pb-0">
        <div className="relative min-h-[46svh] overflow-hidden bg-surface lg:col-span-6 lg:min-h-0">
          <HeroBall />
        </div>
        <div className="flex flex-col justify-center gap-8 lg:col-span-5 lg:col-start-8">
          <p className="max-w-[30ch] text-[clamp(20px,1.7vw,24px)] leading-[1.35]">
            {SUB} Start with a{" "}
            <Link href="#audit" className="font-semibold text-accent underline decoration-accent/50 underline-offset-[5px] hover:decoration-accent">
              free audit of your site
            </Link>
            , or{" "}
            <Link href="#work" className="font-semibold underline decoration-fg/40 underline-offset-[5px] hover:decoration-fg">
              see the work
            </Link>
            .
          </p>
        </div>
      </div>
      <h1 id="hero-h" className="container-x relative z-10 -mt-[0.32em] overflow-hidden text-[clamp(88px,26vw,420px)] font-semibold leading-[0.86] tracking-[-0.06em] lg:-mt-[0.42em]">
        <span className="sr-only">Gravityy Studio: websites and apps that convert</span>
        <span aria-hidden="true" className="block whitespace-nowrap pb-[0.06em]">
          gravityy
        </span>
      </h1>
    </section>
  );
}
