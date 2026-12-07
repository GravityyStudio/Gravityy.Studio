import Link from "@/components/ui/SmartLink";
import Accordion from "@/components/ui/Accordion";
import { getContent } from "@/lib/content";

// The eleven services in four groups (a service added later in the CMS joins the last group).
const GROUPS = [
  { title: "Web & App Design", ids: ["brand", "uiux"], text: "Identity and interfaces, researched and tested with real users before a line of code." },
  { title: "Development", ids: ["web", "app", "mobile", "ecom"], text: "Marketing sites, web apps, mobile apps and stores, shipped to a staging link you can click every week." },
  { title: "Automation & Growth", ids: ["auto", "crm", "seo"], text: "Lead capture, CRM and integrations, search and content, so the site keeps working after launch." },
  { title: "Cloud & Analytics", ids: ["cloud", "data"], text: "Hosting, releases and monitoring, plus the tracking and dashboards behind every decision." },
];

/** Dark services section: numbered accordion rows (001…), each opening to a line and its services as chips. */
export default async function ServicesAccordion() {
  const { services } = await getContent();
  const known = new Set(GROUPS.flatMap((g) => g.ids));
  const items = GROUPS.map((g, i) => {
    const list = services.filter((s) => g.ids.includes(s.id) || (i === GROUPS.length - 1 && !known.has(s.id)));
    return {
      key: g.title,
      number: String(i + 1).padStart(3, "0"),
      title: g.title,
      body: (
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
          <p className="max-w-[44ch] text-[16px] text-muted">{g.text}</p>
          <div>
            <p className="mb-3 text-[14px] text-muted">Categories</p>
            <ul className="flex flex-wrap gap-2">
              {list.map((s) => (
                <li key={s.id}>
                  <Link href={`/services/${s.id}`} className="chip transition-colors hover:bg-fg hover:text-bg">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    };
  });

  return (
    <section id="services" data-theme="dark" aria-labelledby="services-h" className="py-section">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
          <p data-reveal className="text-[14px] text-muted lg:col-span-2">
            What we do
          </p>
          <h2 id="services-h" data-split="scroll" className="display-sm lg:col-span-10">
            Services
          </h2>
        </div>
        <div data-reveal className="mt-14">
          <Accordion items={items} defaultOpen={0} />
        </div>
        <Link href="/contact#project" className="btn btn-primary mt-12">
          Get started
        </Link>
      </div>
    </section>
  );
}
