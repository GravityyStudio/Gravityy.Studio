import { getContent } from "@/lib/content";
import { planPriceText as price } from "@/lib/billing";
import { getPosts } from "@/lib/posts";
import { SITE } from "@/lib/seo";

// /llms.txt: a plain summary for AI tools, built from the same CMS content and plan rows as the site, so prices and
// services can never drift from what checkout charges. Revalidates with the rest of the CMS content.
export const revalidate = 300;

export async function GET() {
  const [{ services, plans, cases, site }, posts] = await Promise.all([getContent(), getPosts()]);
  const pick = (id: string) => services.find((s) => s.id === id);
  const lines = [
    "# Gravityy Studio",
    "",
    "> India-based digital studio that designs, builds and automates websites, web and mobile apps, automation and analytics for founders and growing teams. Based in India. Working with clients worldwide.",
    "",
    "## Services",
    ...(["web", "app", "auto", "data"] as const).flatMap((id) => {
      const s = pick(id);
      return s ? [`- [${s.name}](${SITE}/services/${s.id}): ${s.desc}`] : [];
    }),
    `- [All services](${SITE}/services)`,
    "",
    "## Pricing",
    `- [Pricing](${SITE}/pricing): Website Build (one-time) from ${price(plans, "build-in") ?? "see pricing"} in India, ${price(plans, "build-global") ?? "on request"} internationally; Grow (monthly) from ${price(plans, "grow-in") ?? "see pricing"} in India, ${price(plans, "grow-global") ?? "on request"} internationally.`,
    "",
    "## Work",
    ...cases.slice(0, 3).map((c) => `- [${c.title}](${SITE}/work/${c.slug}) (${c.sector})`),
    `- [All work](${SITE}/work)`,
    "",
    ...(posts.length
      ? ["## Guides", ...posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug})${p.excerpt ? `: ${p.excerpt}` : ""}`), `- [All posts](${SITE}/blog)`, ""]
      : []),
    "## Company",
    `- [Process](${SITE}/process)`,
    `- [Solutions](${SITE}/solutions)`,
    `- [FAQ](${SITE}/faq)`,
    `- [Contact](${SITE}/contact): ${site.email}. Free audit: send a website URL and work email; an automated report (PageSpeed scores, Core Web Vitals, accessibility, SEO and on-page checks) arrives by email in a few minutes.`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
