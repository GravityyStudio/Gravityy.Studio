import Button from "@/components/ui/Button";
import { getContent } from "@/lib/content";

/** The closing call to action: a full-width action-blue panel with white text and a white button. */
export default async function CtaBand() {
  const { site } = await getContent();
  return (
    <section aria-labelledby="cta-h" className="bg-bg pb-section">
      <div className="container-x">
        <div className="flex flex-col gap-8 rounded-2xl bg-action p-8 text-fg tab:p-12 lg:flex-row lg:items-end lg:justify-between lg:p-16">
          <div className="flex flex-col gap-4">
            <h2 id="cta-h" className="text-[clamp(32px,4vw,56px)] font-bold leading-[1.05] tracking-[-0.03em]">
              Have a project? Let&apos;s land it.
            </h2>
            <a href={`mailto:${site.email}`} className="w-fit text-[20px] underline decoration-fg/60 underline-offset-4 hover:decoration-fg">
              {site.email}
            </a>
          </div>
          <Button href="/contact" variant="primary" className="self-start lg:self-auto">
            Start a project
          </Button>
        </div>
      </div>
    </section>
  );
}
