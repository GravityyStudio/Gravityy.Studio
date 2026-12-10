import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import JsonLd from "@/components/JsonLd";
import Markdown from "@/components/Markdown";
import { getPost, getPosts, postDate } from "@/lib/posts";
import { ORG, SITE, breadcrumbLd, pageMeta } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

// ISR: published posts prerender; new ones render on first request and are cached under the `cms` tag.
export const revalidate = 300;
export const dynamicParams = true;
export const generateStaticParams = async () => (await getPosts()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params) {
  const p = await getPost((await params).slug);
  if (!p) return {};
  const meta = pageMeta(`/blog/${p.slug}`, p.title, p.excerpt ?? p.title);
  // Long headlines drop the " — Gravityy Studio" suffix so the title tag stays within ~60 characters.
  const title = p.title.length > 42 ? { absolute: p.title } : p.title;
  return { ...meta, title, openGraph: { ...meta.openGraph, type: "article", ...(p.cover_url ? { images: [p.cover_url] } : {}) } };
}

export default async function PostPage({ params }: Params) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.excerpt ?? undefined,
    image: p.cover_url ?? undefined,
    datePublished: p.published_at ?? p.updated_at,
    dateModified: p.updated_at,
    url: `${SITE}/blog/${p.slug}`,
    mainEntityOfPage: `${SITE}/blog/${p.slug}`,
    author: { "@id": ORG },
    publisher: { "@id": ORG },
  };

  return (
    <main id="main">
      <JsonLd data={[breadcrumbLd([["Blog", "/blog"], [p.title, `/blog/${p.slug}`]]), ld]} />
      <article className="container-x max-w-[760px] pb-section pt-[clamp(140px,16vw,200px)]">
        <h1 className="text-[clamp(30px,3.6vw,42px)] font-semibold leading-[1.05] tracking-[-0.02em]">{p.title}</h1>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-muted">
          <span>{postDate(p)}</span>
          <Link href="/blog" className="group inline-flex min-h-[44px] items-center gap-2 font-medium text-fg underline decoration-fg/30 underline-offset-4 hover:decoration-fg">
            <ArrowLeft size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-0.5" /> All notes
          </Link>
        </p>
        {p.excerpt && <p className="mt-6 text-[18px] leading-snug">{p.excerpt}</p>}
        {p.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element -- CMS URL (Supabase Storage or external)
          <img src={p.cover_url} alt={`Cover image for ${p.title}`} className="mt-10 aspect-[16/9] w-full object-cover" />
        )}
        <div className="mt-12">
          <Markdown source={p.body} />
        </div>
      </article>
    </main>
  );
}
