"use client";
import Link from "@/components/ui/SmartLink";
import Accordion from "@/components/ui/Accordion";
import { useContent } from "../ContentProvider";

/**
 * FAQ as pill rows, one open at a time (button aria-expanded / aria-controls). Every answer stays in the HTML, so the
 * FAQPage structured data matches the page.
 */
export default function HomeFaq({ heading = "Questions", allLink = true }: { heading?: string; allLink?: boolean }) {
  const { faq, site } = useContent();
  const items = faq.map((f) => ({ key: f.q, title: f.q, body: <p className="max-w-[65ch] text-[16px] text-muted">{f.a}</p> }));
  return (
    <section id="faq" data-theme="light" aria-labelledby="faq-h" className="py-section">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <h2 id="faq-h" data-split="scroll" className="display">
            {heading}
          </h2>
          <p className="text-[16px] text-muted">
            Something else? Write to{" "}
            <a href={`mailto:${site.email}`} className="text-fg underline underline-offset-4">
              {site.email}
            </a>
            .
          </p>
          {allLink && (
            <Link href="/faq" className="btn btn-ghost w-fit">
              All questions
            </Link>
          )}
        </div>
        <div data-reveal className="lg:col-span-8">
          <Accordion items={items} variant="pills" />
        </div>
      </div>
    </section>
  );
}
