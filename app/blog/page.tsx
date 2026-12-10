import { ArrowUpRight } from "lucide-react";
import WorkFolders from "@/components/home/WorkFolders";
import Link from "@/components/ui/SmartLink";
import PageHero from "@/components/PageHero";
import ClosingCta from "@/components/home/ClosingCta";
import FooterNewsletter from "@/components/FooterNewsletter";
import JsonLd from "@/components/JsonLd";
import { cmsPageMeta, getContent } from "@/lib/content";
import { getPosts, postDate } from "@/lib/posts";
import { ORG, SITE, breadcrumbLd } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => cmsPageMeta("blog", "/blog");

export default async function BlogPage() {
  const [{ pages }, posts] = await Promise.all([getContent(), getPosts()]);
  return (
    <main id="main">
      <JsonLd
        data={[
          breadcrumbLd([["Blog", "/blog"]]),
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: pages.blog.title,
            url: `${SITE}/blog`,
            publisher: { "@id": ORG },
            blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE}/blog/${p.slug}` })),
          },
        ]}
      />
      <PageHero crumbs={[["Blog", "/blog"]]} title={pages.blog.title} lede={pages.blog.lede} letters />
      <section data-theme="light" aria-labelledby="posts-h" className="pb-section">
        <div className="container-x">
          <h2 id="posts-h" data-split="scroll" className="display">
            Latest notes
          </h2>
          {posts.length ? (
            <ul data-stagger className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 xl:grid-cols-4">
              {posts.map((p, i) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col gap-4 rounded-[var(--r-sm)]">
                    <span className="skeleton media-zoom relative block aspect-[4/3] overflow-hidden rounded-[var(--r-sm)]">
                      {p.cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element -- covers are CMS URLs (Supabase Storage or external)
                        <img src={p.cover_url} alt={`Cover image for ${p.title}`} loading={i < 3 ? "eager" : "lazy"} decoding="async" className="relative h-full w-full object-cover" />
                      ) : (
                        <span aria-hidden="true" className="absolute inset-0 bg-raised" />
                      )}
                    </span>
                    <span className="flex flex-1 flex-col gap-2">
                      <span className="text-[14px] text-muted">{postDate(p)}</span>
                      <span className="text-[20px] font-semibold leading-tight tracking-[-0.02em]">{p.title}</span>
                      {p.excerpt && <span className="line-clamp-3 text-[15px] text-muted">{p.excerpt}</span>}
                      <span className="mt-auto inline-flex items-center gap-1 pt-2 font-semibold">
                        Read{" "}
                        <ArrowUpRight
                          size={16}
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-x-8">
              <p className="max-w-[40ch] text-[18px] leading-snug lg:col-span-6">
                The first notes are on their way: what we learn shipping and growing client systems, once a month.
              </p>
              <div className="lg:col-span-5 lg:col-start-8">
                <FooterNewsletter />
              </div>
            </div>
          )}
        </div>
      </section>
      <WorkFolders id="recent" limit={2} />
      <ClosingCta />
    </main>
  );
}
