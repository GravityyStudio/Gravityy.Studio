"use client";
import Link from "@/components/ui/SmartLink";
import { useContent } from "../ContentProvider";

/**
 * Questions as a table: every answer is open (nothing collapses). Each row puts the question large on the left and its
 * answer beside it, first lines level; the heading sits as the first row's left cell in the softer ink. The same rows
 * feed the FAQPage structured data, so what search engines read is what the page shows.
 */
export default function HomeFaq({ heading = "Questions", allLink = true }: { heading?: string; allLink?: boolean }) {
  const { faq, site } = useContent();

  return (
    <section id="faq" aria-labelledby="faq-h" className="py-[clamp(96px,10vw,160px)]">
      <div className="container-x flex flex-col gap-14 lg:gap-[84px]">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
          <h2 id="faq-h" className="text-[clamp(26px,2.6vw,40px)] font-semibold leading-[1.1] tracking-[-0.02em] text-muted lg:col-span-6">
            {heading}
          </h2>
          <p className="text-[17px] leading-relaxed lg:col-span-5 lg:col-start-8">
            Something else? Write to{" "}
            <a href={`mailto:${site.email}`} className="underline decoration-fg/40 underline-offset-4 hover:decoration-fg">
              {site.email}
            </a>
            {allLink && (
              <>
                {" "}
                or read{" "}
                <Link href="/faq" className="underline decoration-fg/40 underline-offset-4 hover:decoration-fg">
                  all questions
                </Link>
              </>
            )}
            .
          </p>
        </div>
        {faq.map((f) => (
          <div key={f.q} data-panel className="grid gap-3 lg:grid-cols-12 lg:gap-x-8">
            <h3 className="text-[clamp(24px,2.6vw,40px)] font-medium leading-[1.1] tracking-[-0.02em] lg:col-span-6">{f.q}</h3>
            <p className="max-w-[42ch] text-[17px] leading-[1.55] lg:col-span-5 lg:col-start-8 lg:pt-[0.35em]">{f.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
