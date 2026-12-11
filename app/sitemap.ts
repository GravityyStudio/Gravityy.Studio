import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { getPosts } from "@/lib/posts";
import { SITE } from "@/lib/seo";

const PAGES: [string, number][] = [
  ["", 1],
  ["/services", 0.9],
  ["/work", 0.9],
  ["/solutions", 0.8],
  ["/process", 0.7],
  ["/pricing", 0.9],
  ["/faq", 0.6],
  ["/contact", 0.8],
  ["/book", 0.7],
  ["/blog", 0.7],
  ["/team", 0.5],
  ["/privacy", 0.2],
  ["/terms", 0.2],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ services, cases, testimonials }, posts] = await Promise.all([getContent(), getPosts()]);
  // Only posts have a real edit date; a generated "now" on every URL would teach crawlers to ignore lastmod.
  return [
    ...PAGES.map(([path, priority]) => ({ url: `${SITE}${path}`, changeFrequency: "monthly" as const, priority })),
    ...(testimonials.length ? [{ url: `${SITE}/testimonials`, changeFrequency: "monthly" as const, priority: 0.5 }] : []),
    ...services.map((s) => ({ url: `${SITE}/services/${s.id}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...cases.map((c) => ({ url: `${SITE}/work/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: new Date(p.updated_at), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
