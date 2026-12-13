import PageHero from "@/components/PageHero";
import ClosingCta from "@/components/home/ClosingCta";
import { VIDEOS } from "@/lib/pexels";
import WorkFolders from "@/components/home/WorkFolders";
import ExpandVideo from "@/components/ui/ExpandVideo";
import HomeServices from "@/components/home/HomeServices";
import Configurator from "@/components/Configurator";
import JsonLd from "@/components/JsonLd";
import ScopeCompare from "@/components/ScopeCompare";
import { cmsPageMeta, getContent } from "@/lib/content";
import { breadcrumbLd } from "@/lib/seo";

export const generateMetadata = () => cmsPageMeta("services", "/services");

export default async function ServicesPage() {
  const { pages, services } = await getContent();
  return (
    <main id="main">
      <JsonLd data={breadcrumbLd([["Services", "/services"]])} />
      <PageHero crumbs={[["Services", "/services"]]} title="Services" lede={`${pages.services.title} ${pages.services.lede}`} />
      <ExpandVideo label="Circuit board lights (stock footage, Pexels)" sources={[{ src: VIDEOS.services, type: "video/mp4" }]} />
      <HomeServices
        eyebrow="Services"
        heading="Every service"
        items={services.map((s) => ({ label: s.name, desc: s.desc, href: `/services/${s.id}` }))}
        more={null}
      />
      <WorkFolders id="recent" limit={2} />
      <Configurator />
      <ScopeCompare services={services} />
      <ClosingCta />
    </main>
  );
}
