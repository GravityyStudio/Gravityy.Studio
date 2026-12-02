import Link from "@/components/ui/SmartLink";
import { getContent } from "@/lib/content";

// Build covers design and delivery (the brief's four plus brand and UI/UX, so all eleven services appear); Grow is the rest.
const BUILD = ["brand", "uiux", "web", "app", "mobile", "ecom"];

/**
 * Services on the light band: "Eleven services, one team." in two panels, Build (white) and Grow (near-black). Each
 * row links to its service page. A service added later in the CMS joins Grow.
 */
export default async function ServicesBands() {
  const { services } = await getContent();
  const build = services.filter((s) => BUILD.includes(s.id));
  const grow = services.filter((s) => !BUILD.includes(s.id));
  const panels = [
    { name: "Build", items: build, cls: "bg-card-light text-ink", sub: "text-ink-2", hover: "hover:bg-light" },
    { name: "Grow", items: grow, cls: "bg-bg text-fg", sub: "text-muted", hover: "hover:bg-surface" },
  ];

  return (
    <section id="services" aria-labelledby="services-h" className="bg-light py-section text-ink">
      <div className="container-x">
        <h2 id="services-h" className="display max-w-[16ch]">
          Eleven services, one team.
        </h2>
        <p className="mt-5 max-w-[56ch] text-[20px] leading-[32px] text-ink-2">The same people from the first call to the last release, and you own the code, design files and accounts.</p>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {panels.map((p) => (
            <div key={p.name} className={`rounded-card p-6 tab:p-8 ${p.cls}`}>
              <h3 className="text-[32px] font-bold tracking-[-0.03em]">{p.name}</h3>
              <ul className="mt-6 flex flex-col gap-1">
                {p.items.map((s) => (
                  <li key={s.id}>
                    <Link href={`/services/${s.id}`} className={`flex min-h-[44px] flex-col gap-1 rounded-sm px-3 py-3 transition-colors duration-200 -mx-3 ${p.hover}`}>
                      <span className="text-[20px] font-medium leading-tight">{s.name}</span>
                      <span className={`text-[16px] ${p.sub}`}>{s.desc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
