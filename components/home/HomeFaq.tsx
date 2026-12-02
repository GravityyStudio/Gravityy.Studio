"use client";
import Link from "@/components/ui/SmartLink";
import { useContent } from "../ContentProvider";

/**
 * FAQ as a native accordion (details/summary: Enter/Space toggle, no script needed). The + turns into × when open.
 * Answers stay in the HTML, so the FAQPage structured data matches what the page holds.
 */
export default function HomeFaq({ heading = "Questions", allLink = true }: { heading?: string; allLink?: boolean }) {
  const { faq, site } = useContent();

  return (
    <section id="faq" aria-labelledby="faq-h" className="bg-bg py-section">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <h2 id="faq-h" className="display">
            {heading}
          </h2>
          <p className="text-[16px] text-muted">
            Something else? Write to{" "}
            <a href={`mailto:${site.email}`} className="text-fg underline decoration-fg/40 underline-offset-4 hover:decoration-fg">
              {site.email}
            </a>
            .
          </p>
          {allLink && (
            <Link href="/faq" className="inline-flex min-h-[44px] w-fit items-center font-medium underline decoration-fg/40 underline-offset-4 hover:decoration-fg">
              All questions
            </Link>
          )}
        </div>
        <div className="flex flex-col lg:col-span-8">
          {faq.map((f) => (
            <details key={f.q} className="group border-b border-line-dark first:border-t">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-[20px] font-medium leading-tight [&::-webkit-details-marker]:hidden">
                <h3>{f.q}</h3>
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-surface text-[24px] leading-none transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[65ch] pb-6 text-[16px] leading-[24px] text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
