import PageHero from "@/components/PageHero";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/ui/SmartLink";
import { pageMeta, breadcrumbLd } from "@/lib/seo";

export const metadata = pageMeta(
  "/book",
  "Book a call",
  "Pick a time for a free 30-minute Google Meet call with Gravityy Studio about your website, app or automation project.",
);

// Cal.com event path, e.g. "gravityystudio/discovery-call" (set in Vercel). The event's location is Google Meet, so
// Cal.com creates the Meet link and sends the invite itself; nothing is stored on this site.
const CAL = process.env.NEXT_PUBLIC_CAL_LINK?.replace(/^https?:\/\/(app\.)?cal\.com\//, "").replace(/^\/+|\/+$/g, "");

export default function BookPage() {
  return (
    <main id="main">
      <JsonLd data={breadcrumbLd([["Book a call", "/book"]])} />
      <PageHero crumbs={[["Book a call", "/book"]]} title="Book a call" lede="Pick a time that suits you. You get a Google Meet link by email straight away." />
      <section data-theme="light" aria-label="Booking calendar" className="pb-section">
        <div className="container-x">
          {CAL ? (
            <iframe
              src={`https://cal.com/${CAL}?embed=true&layout=month_view`}
              title="Booking calendar"
              loading="lazy"
              className="h-[min(760px,85svh)] min-h-[620px] w-full rounded-[var(--r-lg)] border border-[rgb(var(--line-strong))] bg-white"
            />
          ) : (
            <p className="text-[18px]">Online booking opens soon.</p>
          )}
          <p className="mt-6 text-[15px] text-muted">
            Prefer to write?{" "}
            <Link href="/contact#project" className="underline underline-offset-4">
              Send us your project details
            </Link>{" "}
            and we&rsquo;ll reply within one working day.
          </p>
        </div>
      </section>
    </main>
  );
}
