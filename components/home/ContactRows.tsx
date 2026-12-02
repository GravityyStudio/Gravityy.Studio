"use client";
import { ArrowRight } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { useContent } from "../ContentProvider";
import { useUI } from "../Providers";

const row = "flex min-h-[clamp(84px,10vw,150px)] items-end px-4 pb-[0.35em] text-[clamp(30px,6vw,88px)] leading-none tracking-[-0.035em] sm:px-6 lg:px-8";

/** Contact as rows of display type in two alternating tones: the greeting, the email, the free audit, where we are. */
export default function ContactRows() {
  const { site } = useContent();
  const { openContact } = useUI();
  return (
    <section id="contact" aria-labelledby="contact-h">
      <div className={`${row} bg-surface`}>
        <h2 id="contact-h" className="flex items-center gap-[0.4em] font-semibold">
          Let&apos;s talk
          <button
            type="button"
            onClick={() => openContact()}
            aria-label="Send us a message"
            className="grid h-[0.9em] w-[0.9em] place-items-center rounded-full bg-accent text-on-accent transition-transform duration-300 ease-brand hover:translate-x-1 active:scale-95"
          >
            <ArrowRight className="h-[0.45em] w-[0.45em]" aria-hidden="true" />
          </button>
        </h2>
      </div>
      <a href={`mailto:${site.email}`} className={`${row} bg-raised break-all transition-colors hover:text-accent`}>
        {site.email}
      </a>
      <Link href="#audit" className={`${row} bg-surface transition-colors hover:text-accent`}>
        Free website audit
      </Link>
      <p className={`${row} bg-raised text-muted`}>India, working worldwide</p>
    </section>
  );
}
