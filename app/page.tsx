import { Suspense, type ReactNode } from "react";
import HomeHero from "@/components/home/HomeHero";
import RecentWork from "@/components/home/RecentWork";
import ServicesBands from "@/components/home/ServicesBands";
import ProcessSteps from "@/components/home/ProcessSteps";
import PricingTiers from "@/components/home/PricingTiers";
import HomeFaq from "@/components/home/HomeFaq";
import CtaBand from "@/components/home/CtaBand";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { faqLd } from "@/lib/seo";

// Each below-fold section is its own Suspense boundary → React hydrates them selectively and
// interruptibly instead of in one long main-thread task.
const Lazy = ({ children }: { children: ReactNode }) => <Suspense fallback={null}>{children}</Suspense>;

// Home, in order: hero with the free-audit form (#audit) → recent work → services (light band) → process → pricing
// (light band) → FAQ → the blue call to action. The footer closes with the wordmark.
export default async function Home() {
  const content = await getContent();
  return (
    <main id="main">
      <JsonLd data={faqLd(content)} />
      <HomeHero />
      <Lazy><RecentWork /></Lazy>
      <Lazy><ServicesBands /></Lazy>
      <Lazy><ProcessSteps /></Lazy>
      <Lazy><PricingTiers /></Lazy>
      <Lazy><HomeFaq /></Lazy>
      <Lazy><CtaBand /></Lazy>
    </main>
  );
}
