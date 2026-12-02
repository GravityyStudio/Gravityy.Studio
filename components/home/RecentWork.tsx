import Image from "next/image";
import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";
import { posterIfAny, type Case } from "@/lib/casePosters";

/**
 * Recent work: one large 4:3 card per project, the whole card a single link to the live site (new tab). The picture
 * scales to 1.03 on hover (300ms); long names clamp to two lines; a project without a picture shows its name on a
 * raised block. 3 / 2 / 1 columns.
 */
export default async function RecentWork() {
  const cases = (await getContent()).cases as Case[];
  return (
    <section id="work" aria-labelledby="work-h" className="bg-bg py-section">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="work-h" className="display">
            Recent work
          </h2>
          <Link href="/work" className="inline-flex min-h-[44px] items-center rounded-sm px-2 text-[16px] font-medium underline decoration-fg/40 underline-offset-4 hover:decoration-fg">
            All projects
          </Link>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-10 tab:grid-cols-2 xl:grid-cols-3">
          {cases.map((c) => {
            const name = c.title.split(":")[0];
            const pic = posterIfAny(c.slug);
            const href = c.url && !c.url.includes("gravityystudio.com") ? c.url : `/work/${c.slug}`;
            const external = href.startsWith("http");
            return (
              <li key={c.slug}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex flex-col gap-4 rounded-card focus-visible:outline-offset-4"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-card bg-surface">
                    {pic ? (
                      <Image
                        src={pic}
                        alt={c.alt}
                        fill
                        sizes="(min-width:1280px) 400px, (min-width:820px) 50vw, 100vw"
                        quality={60}
                        className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center p-6 text-center text-[24px] font-bold">{name}</span>
                    )}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="line-clamp-2 text-[24px] font-bold leading-tight tracking-[-0.02em]">{name}</span>
                    <span className="text-[16px] text-muted">
                      {c.sector}
                      {external && <span className="sr-only"> (live site, opens in a new tab)</span>}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
