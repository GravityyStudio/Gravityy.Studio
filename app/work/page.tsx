import PageHero from "@/components/PageHero";
import ClosingCta from "@/components/home/ClosingCta";
import WorkGrid from "@/components/work/WorkGrid";
import ExpandVideo from "@/components/ui/ExpandVideo";
import Testimonials from "@/components/home/Testimonials";
import JsonLd from "@/components/JsonLd";
import { cmsPageMeta, getContent } from "@/lib/content";
import { breadcrumbLd, workLd } from "@/lib/seo";

export const generateMetadata = () => cmsPageMeta("work", "/work");

export default async function WorkPage() {
  const content = await getContent();
  return (
    <main id="main">
      <JsonLd data={[breadcrumbLd([["Work", "/work"]]), workLd(content)]} />
      <PageHero crumbs={[["Work", "/work"]]} title={content.pages.work.title} lede={content.pages.work.lede} />
      <ExpandVideo
        label="Gravityy Studio showreel"
        poster="/media/showreel-poster.jpg"
        sources={[
          { src: "/media/showreel.webm", type: "video/webm" },
          { src: "/media/showreel.mp4", type: "video/mp4" },
        ]}
      />
      <WorkGrid title="Projects" filters />
      <Testimonials />
      <ClosingCta />
    </main>
  );
}
