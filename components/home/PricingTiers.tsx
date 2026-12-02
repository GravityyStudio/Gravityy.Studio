import Button from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";
import { fmtINR, fmtUSD, toUSD, type Scope } from "@/lib/pricing";
import serviceCopy from "@/data/service-copy.json";

const TIERS: { id: Scope; label: string }[] = [
  { id: "lean", label: "Lean" },
  { id: "standard", label: "Standard" },
  { id: "advanced", label: "Advanced" },
];

/**
 * Pricing on the light band: Lean / Standard / Advanced for a website (the live Website Development prices and what
 * each scope includes), the middle card inverted. The timeline rule and the estimate for other services follow.
 */
export default async function PricingTiers() {
  const { services, usdRate } = await getContent();
  const web = services.find((s) => s.id === "web");
  if (!web) return null;
  const scopes = serviceCopy.web.scopes as Record<Scope, string>;

  return (
    <section id="pricing" aria-labelledby="pricing-h" className="bg-light py-section text-ink">
      <div className="container-x">
        <h2 id="pricing-h" className="display max-w-[18ch]">
          Website pricing, three scopes.
        </h2>
        <p className="mt-5 max-w-[56ch] text-[20px] leading-[32px] text-ink-2">Fixed prices for a website build. Every other service has its own three prices on its page.</p>
        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {TIERS.map((t) => {
            const dark = t.id === "standard";
            return (
              <li key={t.id} className={`flex flex-col gap-6 rounded-card p-6 tab:p-8 ${dark ? "bg-bg text-fg" : "bg-card-light text-ink"}`}>
                <h3 className="text-[24px] font-bold">{t.label}</h3>
                <p className="flex flex-col gap-1">
                  <span className="text-[56px] font-bold leading-none tracking-[-0.03em] tabular-nums">{fmtINR(web.prices[t.id])}</span>
                  <span className={`text-[16px] ${dark ? "text-muted" : "text-ink-2"}`}>≈ {fmtUSD(toUSD(web.prices[t.id], usdRate))}, standard timeline</span>
                </p>
                <p className={`flex-1 text-[16px] leading-[24px] ${dark ? "text-muted" : "text-ink-2"}`}>{scopes[t.id]}</p>
                <Button href="/contact" variant={dark ? "accent" : "dark"}>
                  Start a project
                </Button>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[16px] text-ink-2">
          <span>A rush timeline adds 30%; a flexible one takes 10% off.</span>
          <Link href="/pricing#configurator" className="inline-flex min-h-[44px] items-center font-medium text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
            Build an estimate for any service
          </Link>
        </p>
      </div>
    </section>
  );
}
