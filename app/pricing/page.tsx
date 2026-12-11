import PageHero from "@/components/PageHero";
import ClosingCta from "@/components/home/ClosingCta";
import WorkFolders from "@/components/home/WorkFolders";
import HomePricing from "@/components/home/HomePricing";
import Configurator from "@/components/Configurator";
import HomeFaq from "@/components/home/HomeFaq";
import JsonLd from "@/components/JsonLd";
import { cmsPageMeta, getContent } from "@/lib/content";
import Link from "next/link";
import { breadcrumbLd, offersLd } from "@/lib/seo";
import { planPriceText } from "@/lib/billing";

const GUIDES: [string, string][] = [
  ["/blog/website-cost-india", "How much does a website cost?"],
  ["/blog/app-development-cost-india", "How much does an app cost?"],
  ["/blog/automation-cost", "How much does automation cost?"],
];

export const generateMetadata = () => cmsPageMeta("pricing", "/pricing");

export default async function PricingPage() {
  const { pages, plans } = await getContent();
  const build = planPriceText(plans, "build-in");
  const grow = planPriceText(plans, "grow-in");
  return (
    <main id="main">
      <JsonLd data={[breadcrumbLd([["Pricing", "/pricing"]]), offersLd(plans)]} />
      <PageHero crumbs={[["Pricing", "/pricing"]]} title={pages.pricing.title} lede={pages.pricing.lede} />
      {build && grow && (
        <div className="container-x pb-2">
          <p className="max-w-[70ch] text-[17px] leading-relaxed text-muted">
            In India, a website build starts at {build} and the monthly Grow plan at {grow}. Clients outside India are quoted in USD on request. Every project
            gets a fixed price before work starts.
          </p>
        </div>
      )}
      <HomePricing />
      <Configurator />
      <section aria-labelledby="guides-h" className="container-x py-12">
        <h2 id="guides-h" className="text-[clamp(24px,2.6vw,36px)] font-semibold tracking-[-0.03em]">
          Cost guides
        </h2>
        <ul className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-10">
          {GUIDES.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="arrow-link inline-flex min-h-[44px] items-center text-[17px] font-medium underline-offset-4 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <WorkFolders id="recent" limit={2} />
      <HomeFaq />
      <ClosingCta />
    </main>
  );
}
