import Button from "@/components/ui/Button";
import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";
import { fmtINR } from "@/lib/pricing";

/**
 * The offer as one line: the starting price of a website build (live plan row, CMS → Plans), the figure set on a
 * lime block so it reads as an object in the sentence. What it includes beside one action; the estimate as a link.
 */
export default async function PricingStatement() {
  const { plans } = await getContent();
  const build = plans.find((p) => p.id === "build-in" && p.active) ?? plans.find((p) => p.region === "IN" && p.interval === "one_time");
  if (!build) return null;
  const price = fmtINR(build.amount_minor / 100);

  return (
    <section id="pricing" aria-labelledby="pricing-h" className="bg-surface py-[clamp(96px,10vw,160px)]">
      <div className="container-x flex min-h-[56svh] flex-col justify-between gap-16">
        <h2 id="pricing-h" data-reveal className="text-[clamp(44px,8vw,128px)] font-semibold leading-[0.95] tracking-[-0.045em]">
          Websites from{" "}
          <span className="inline-block whitespace-nowrap bg-accent px-[0.15em] text-on-accent">{price}</span>
        </h2>
        <div data-panel className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <p className="max-w-[46ch] text-[clamp(18px,1.4vw,20px)] leading-relaxed lg:col-span-6">
            A fixed price for a complete marketing website (+18% GST in India), with tracking from day one and 30 days of support after launch. Monthly
            Grow plans and international pricing are on the pricing page.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:col-span-5 lg:col-start-8 lg:justify-end">
            <Link href="/pricing#configurator" className="inline-flex min-h-[44px] items-center text-[16px] font-semibold underline decoration-fg/40 underline-offset-[6px] hover:decoration-fg">
              Build an estimate
            </Link>
            <Button href="/pricing" variant="primary">
              See pricing
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
