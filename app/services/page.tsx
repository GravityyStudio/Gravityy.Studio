import PageHero from "@/components/PageHero";
import { VIDEOS } from "@/lib/pexels";
import WorkGrid from "@/components/work/WorkGrid";
import ExpandVideo from "@/components/ui/ExpandVideo";
import HomeServices from "@/components/home/HomeServices";
import Configurator from "@/components/Configurator";
import JsonLd from "@/components/JsonLd";
import { cmsPageMeta, getContent } from "@/lib/content";
import { breadcrumbLd } from "@/lib/seo";

export const generateMetadata = () => cmsPageMeta("services", "/services");

export default async function ServicesPage() {
  const { pages, services } = await getContent();
  return (
    <main id="main">
      <JsonLd data={breadcrumbLd([["Services", "/services"]])} />
      <PageHero crumbs={[["Services", "/services"]]} title={pages.services.title} lede={pages.services.lede} />
      <ExpandVideo label="Circuit board lights (stock footage, Pexels)" sources={[{ src: VIDEOS.services, type: "video/mp4" }]} />
      <HomeServices heading="Every service" items={services.map((s) => ({ label: s.name, desc: s.desc, href: `/services/${s.id}` }))} more={null} />
      <WorkGrid id="recent" title="Recent work" limit={3} />
      <Configurator />
    </main>
  );
}
