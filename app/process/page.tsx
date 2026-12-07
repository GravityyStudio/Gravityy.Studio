import PageHero from "@/components/PageHero";
import ClosingCta from "@/components/home/ClosingCta";
import WorkFolders from "@/components/home/WorkFolders";
import HomeServices from "@/components/home/HomeServices";
import ProcessPath from "@/components/home/ProcessPath";
import JsonLd from "@/components/JsonLd";
import { cmsPageMeta, getContent } from "@/lib/content";
import { breadcrumbLd } from "@/lib/seo";

export const generateMetadata = () => cmsPageMeta("process", "/process");

export default async function ProcessPage() {
  const { pages, stack } = await getContent();
  return (
    <main id="main">
      <JsonLd data={breadcrumbLd([["Process", "/process"]])} />
      <PageHero crumbs={[["Process", "/process"]]} title={pages.process.title} lede={pages.process.lede} />
      <ProcessPath link={false} />
      <WorkFolders id="recent" eyebrow="Recent work" title="Built, shipped, live." limit={2} />
      <HomeServices id="stack" eyebrow="Stack" heading="Tools we trust" items={stack.map((g) => ({ label: g.group, desc: g.items.join(", ") }))} more={null} />
      <ClosingCta />
    </main>
  );
}
