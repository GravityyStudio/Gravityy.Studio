"use client";
import { ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { useContent } from "../ContentProvider";

// Default list: eleven services read as eight capabilities: [service page, short name]. Descriptions come from the CMS.
const ROWS: [string, string][] = [
  ["web", "Websites"],
  ["app", "Web apps & SaaS"],
  ["mobile", "Mobile apps"],
  ["ecom", "E-commerce"],
  ["uiux", "Brand & UI/UX"],
  ["auto", "Automation & CRM"],
  ["data", "Analytics & SEO"],
  ["cloud", "Cloud & DevOps"],
];

export type PosterItem = { label: string; desc: string; href?: string };
type Props = { id?: string; heading?: string; eyebrow?: string; items?: PosterItem[]; more?: { href: string; label: string } | null };

/**
 * A list section in the home page's style: a starred label and a big heading, then numbered rows (01, 02…) with the
 * name, the description and, when the row links somewhere, a round arrow; hairlines between. Rows rise in on scroll.
 */
export default function HomeServices({
  id = "services",
  heading = "What we build",
  eyebrow,
  items,
  more = { href: "/services", label: "All eleven services, with tools and a live estimate" },
}: Props) {
  const { services } = useContent();
  const rows =
    items ??
    ROWS.flatMap(([sid, label]) => {
      const s = services.find((x) => x.id === sid);
      return s ? [{ label, desc: s.desc, href: `/services/${sid}` }] : [];
    });

  return (
    <section id={id} data-theme="light" aria-labelledby={`${id}-h`} className="py-section">
      <div className="container-x">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={`${id}-h`} data-split="scroll" className="mt-4 max-w-[18ch] text-[clamp(34px,4.2vw,62px)] font-semibold leading-[1] tracking-[-0.04em]">
          {heading}
        </h2>
        <ol className="mt-12 border-t border-line">
          {rows.map((r, i) => (
            <li
              key={r.label}
              data-reveal
              className="group relative grid gap-3 border-b border-line py-7 sm:grid-cols-[48px_1fr_auto] lg:grid-cols-[64px_minmax(0,5fr)_minmax(0,5fr)_auto] lg:items-center lg:gap-8"
            >
              <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-[clamp(24px,2.6vw,36px)] font-medium max-sm:pr-14 leading-[1.1] tracking-[-0.03em] transition-transform duration-500 group-hover:translate-x-2">
                {r.href ? (
                  <Link href={r.href} className="after:absolute after:inset-0">
                    {r.label}
                  </Link>
                ) : (
                  r.label
                )}
              </h3>
              <p className="max-w-[52ch] text-[16px] leading-[1.45] text-muted sm:col-start-2 lg:col-start-auto">{r.desc}</p>
              {r.href && (
                <span
                  aria-hidden="true"
                  className="grid h-12 w-12 place-items-center rounded-full border border-line transition-colors group-hover:border-transparent group-hover:bg-[rgb(var(--ink))] group-hover:text-white max-sm:absolute max-sm:right-0 max-sm:top-6 sm:col-start-3 sm:row-start-1 lg:col-start-4"
                >
                  <ArrowRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
                </span>
              )}
            </li>
          ))}
        </ol>
        {more && (
          <p data-reveal className="mt-10">
            <Link href={more.href} className="arrow-link inline-flex min-h-[44px] items-center text-[15px] font-medium">
              {more.label}{" "}
              <span aria-hidden="true" className="arrow ml-1">
                <ArrowRight size="1em" strokeWidth={1.75} className="inline align-[-0.125em]" />
              </span>
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
