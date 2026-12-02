import { Suspense, type ReactNode } from "react";
import HomeHero from "@/components/home/HomeHero";
import WorkSeam from "@/components/home/WorkSeam";
import ServicesIndex from "@/components/home/ServicesIndex";
import ProcessColumn from "@/components/home/ProcessColumn";
import PricingStatement from "@/components/home/PricingStatement";
import HomeFaq from "@/components/home/HomeFaq";
import ContactRows from "@/components/home/ContactRows";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { faqLd } from "@/lib/seo";

// Each below-fold section is its own Suspense boundary → React hydrates them selectively and
// interruptibly instead of in one long main-thread task.
const Lazy = ({ children }: { children: ReactNode }) => <Suspense fallback={null}>{children}</Suspense>;

// Home, in order: the name and the ball → selected work → what we do → how a project runs → the price → questions →
// contact. The free audit form (the primary action) is in the footer (#audit) on every page.
export default async function Home() {
  const content = await getContent();
  return (
    <main id="main">
      <JsonLd data={faqLd(content)} />
      <HomeHero />
      <Lazy><WorkSeam /></Lazy>
      <Lazy><ServicesIndex /></Lazy>
      <Lazy><ProcessColumn /></Lazy>
      <Lazy><PricingStatement /></Lazy>
      <Lazy><HomeFaq /></Lazy>
      <Lazy><ContactRows /></Lazy>
    </main>
  );
}
