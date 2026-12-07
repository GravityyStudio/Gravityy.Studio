import PageHero from "@/components/PageHero";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/ui/SmartLink";
import CopyEmail from "@/components/ui/CopyEmail";
import ContactBlock from "@/components/ContactBlock";
import AuditForm from "@/components/AuditForm";
import { cmsPageMeta, getContent } from "@/lib/content";
import { breadcrumbLd } from "@/lib/seo";

export const generateMetadata = () => cmsPageMeta("contact", "/contact");

/** Contact: the giant title, the email with a copy button, the free audit (#audit), then the "Let's talk" form (#project). */
export default async function ContactPage() {
  const { pages, site } = await getContent();
  return (
    <main id="main">
      <JsonLd data={breadcrumbLd([["Contact", "/contact"]])} />
      <PageHero crumbs={[["Contact", "/contact"]]} title={pages.contact.title} lede={pages.contact.lede} />
      <section data-theme="light" aria-label="Email and client login" className="pb-section">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <CopyEmail email={site.email} label="New projects and questions" />
          </div>
          <div className="flex flex-col gap-2 lg:col-span-4 lg:col-start-9">
            <p className="text-[14px] text-muted">Existing clients</p>
            <Link href={site.clientLoginHref} className="arrow-link inline-flex min-h-[44px] items-center text-[24px] font-semibold tracking-[-0.02em]">
              Client login <span aria-hidden="true" className="arrow ml-1">↗</span>
            </Link>
            <p className="mt-4 text-[14px] text-muted">Made in India, working worldwide.</p>
          </div>
        </div>
      </section>
      <section id="audit-section" data-theme="light" aria-labelledby="audit-intro-h" className="pb-section">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <h2 id="audit-intro-h" data-split="scroll" className="display">
              Start with a free audit
            </h2>
            <p className="max-w-[40ch] text-[18px] text-muted">
              Send your website and work email. We test its speed, Core Web Vitals, accessibility, SEO and on-page basics, and the report arrives by email in a few
              minutes.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <AuditForm />
          </div>
        </div>
      </section>
      <ContactBlock />
    </main>
  );
}
