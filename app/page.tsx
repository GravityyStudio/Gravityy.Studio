import HomeHero from "@/components/home/HomeHero";
import WorkFolders from "@/components/home/WorkFolders";
import ServicesList from "@/components/home/ServicesList";
import ProcessPath from "@/components/home/ProcessPath";
import FounderIntro from "@/components/home/FounderIntro";
import Testimonials from "@/components/home/Testimonials";
import ValueStatement from "@/components/home/ValueStatement";
import CareCards from "@/components/home/CareCards";
import Team from "@/components/home/Team";
import HomeFaq from "@/components/home/HomeFaq";
import ClosingCta from "@/components/home/ClosingCta";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { faqLd } from "@/lib/seo";

// Home: dark hero panel → work folders (screens rise out on scroll) → numbered services → green process with the
// scroll-drawn line → founder intro + tools → testimonial card that grows in → statement word fill → aftercare and
// automation cards → team → FAQ folders → closing wordmark + growing "Have an idea?" card → footer with the dot
// wordmark. Testimonials, team and the founder intro come from the CMS and stay hidden until there are real entries.
// No Suspense boundaries: the page must hydrate in one pass before the motion layer splits any text.
export default async function Home() {
  const content = await getContent();
  return (
    <main id="main">
      <JsonLd data={faqLd(content)} />
      <HomeHero />
      <WorkFolders />
      <ServicesList />
      <ProcessPath />
      <FounderIntro />
      <Testimonials />
      <ValueStatement />
      <CareCards />
      <Team limit={4} />
      <HomeFaq />
      <ClosingCta />
    </main>
  );
}
