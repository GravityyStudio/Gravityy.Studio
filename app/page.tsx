import HomeHero from "@/components/home/HomeHero";
import ValueStatement from "@/components/home/ValueStatement";
import ServicesAccordion from "@/components/home/ServicesAccordion";
import WhyUs from "@/components/home/WhyUs";
import StatsRow from "@/components/home/StatsRow";
import HomeFaq from "@/components/home/HomeFaq";
import Testimonials from "@/components/home/Testimonials";
import Team from "@/components/home/Team";
import ContactBlock from "@/components/ContactBlock";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { faqLd } from "@/lib/seo";

// Home (agency-motion-design order): light hero + project strip → light value statement + stat cards → dark services
// accordion → light "why us" cards → stats count-up → dark testimonials → light team → FAQ pills → dark "Let's talk"
// contact block → black footer. Testimonials and team come from the CMS and stay hidden until there are real ones. No Suspense boundaries: the page must hydrate in one pass
// before the motion layer splits any text (splitting a not-yet-hydrated section breaks hydration).
export default async function Home() {
  const content = await getContent();
  return (
    <main id="main">
      <JsonLd data={faqLd(content)} />
      <HomeHero />
      <ValueStatement />
      <ServicesAccordion />
      <WhyUs />
      <StatsRow />
      <Testimonials />
      <Team limit={4} />
      <HomeFaq />
      <ContactBlock />
    </main>
  );
}
