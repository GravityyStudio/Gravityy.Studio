import { Suspense, type ReactNode } from "react";
import HomeHero from "@/components/home/HomeHero";
import ValueStatement from "@/components/home/ValueStatement";
import ServicesAccordion from "@/components/home/ServicesAccordion";
import WhyUs from "@/components/home/WhyUs";
import StatsRow from "@/components/home/StatsRow";
import HomeFaq from "@/components/home/HomeFaq";
import ContactBlock from "@/components/ContactBlock";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { faqLd } from "@/lib/seo";

// Each below-fold section is its own Suspense boundary → React hydrates them selectively and
// interruptibly instead of in one long main-thread task.
const Lazy = ({ children }: { children: ReactNode }) => <Suspense fallback={null}>{children}</Suspense>;

// Home (agency-motion-design order): light hero + project strip → light value statement + stat cards → dark services
// accordion → light "why us" cards → stats count-up → FAQ pills → dark "Let's talk" contact block → black footer.
// Testimonials are left out until there are real ones.
export default async function Home() {
  const content = await getContent();
  return (
    <main id="main">
      <JsonLd data={faqLd(content)} />
      <HomeHero />
      <Lazy><ValueStatement /></Lazy>
      <Lazy><ServicesAccordion /></Lazy>
      <Lazy><WhyUs /></Lazy>
      <Lazy><StatsRow /></Lazy>
      <Lazy><HomeFaq /></Lazy>
      <ContactBlock />
    </main>
  );
}
