import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Button from "@/components/ui/Button";
import { posterFor } from "@/lib/casePosters";

// A reference sheet of every component in every state (the brief's QA list). Not linked, not indexed.
export const metadata: Metadata = { title: "Component states", robots: { index: false, follow: false } };

const STATES = ["default", "hover", "focus", "active", "disabled", "loading", "error"] as const;
type S = (typeof STATES)[number];
const forced = (s: S) => (s === "default" ? undefined : s);

function Row({ title, children, light = false }: { title: string; children: React.ReactNode; light?: boolean }) {
  return (
    <section aria-labelledby={`st-${title}`} className={`rounded-card p-6 tab:p-8 ${light ? "bg-light text-ink" : "bg-surface"}`}>
      <h2 id={`st-${title}`} className="text-[24px] font-bold">
        {title}
      </h2>
      <div className="mt-6 grid gap-6 tab:grid-cols-2 xl:grid-cols-4">{children}</div>
    </section>
  );
}
const Cell = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col items-start gap-3">
    <span className="text-[14px] opacity-70">{label}</span>
    {children}
  </div>
);

export default function StatesPage() {
  if (process.env.VERCEL_ENV === "production") notFound(); // QA sheet: local and preview builds only
  const poster = posterFor("morsiqo");
  return (
    <main id="main" className="container-x flex flex-col gap-8 pb-section pt-[112px]">
      <h1 className="display">Component states</h1>
      <p className="max-w-[65ch] text-[16px] text-muted">
        Default, hover, focus-visible, active, disabled, loading and error for each component. Hover, focus and active are forced here with data-state so they
        can be seen side by side; on the site they come from the pointer and keyboard.
      </p>

      {(
        [
          ["Button / primary", "accent", false],
          ["Button / ghost", "ghost", false],
          ["Button / white (on the action band)", "primary", false],
          ["Button / dark (on light bands)", "dark", true],
        ] as const
      ).map(([title, variant, light]) => (
        <Row key={title} title={title} light={light}>
          {STATES.map((s) => (
            <Cell key={s} label={s}>
              <Button variant={variant} state={forced(s)} disabled={s === "disabled"} loading={s === "loading"}>
                {s === "loading" ? "Sending…" : "Send my free audit"}
              </Button>
            </Cell>
          ))}
        </Row>
      ))}

      <Row title="Input">
        {STATES.map((s) => (
          <Cell key={s} label={s}>
            <label htmlFor={`in-${s}`} className="text-[16px] font-medium">
              Website URL
            </label>
            <div className="relative w-full">
              <input
                id={`in-${s}`}
                className="input"
                placeholder="yourcompany.com"
                defaultValue={s === "active" || s === "error" || s === "loading" ? (s === "error" ? "not a url" : "example.com") : undefined}
                data-state={s === "hover" || s === "focus" || s === "error" ? s : undefined}
                disabled={s === "disabled"}
                aria-busy={s === "loading" || undefined}
                aria-invalid={s === "error" || undefined}
                aria-describedby={s === "error" ? "in-error-msg" : undefined}
                readOnly
              />
              {s === "loading" && (
                <span aria-hidden="true" className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-current border-r-transparent" />
              )}
            </div>
            {s === "error" && (
              <p id="in-error-msg" className="text-[14px] text-danger">
                Enter a full URL like yourcompany.com.
              </p>
            )}
          </Cell>
        ))}
      </Row>

      <Row title="Audit form">
        <Cell label="idle">
          <span className="text-[16px]">Fields empty, button &ldquo;Send my free audit&rdquo;.</span>
        </Cell>
        <Cell label="loading">
          <Button state="loading" loading>
            Sending…
          </Button>
        </Cell>
        <Cell label="success">
          <p role="status" className="text-[20px] font-bold">
            Audit requested.
          </p>
          <span className="text-[16px] text-muted">Check your inbox in a few minutes.</span>
        </Cell>
        <Cell label="error">
          <p className="text-[14px] text-danger">Something went wrong on our side.</p>
          <Button variant="ghost">Try again</Button>
        </Cell>
      </Row>

      <Row title="Project card">
        {(["default", "hover", "focus", "missing image"] as const).map((s) => (
          <Cell key={s} label={s}>
            <a
              href="#main"
              className={`flex w-full flex-col gap-3 rounded-card ${s === "focus" ? "outline outline-2 outline-offset-4 outline-[rgb(var(--focus-ring))]" : ""}`}
            >
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-card bg-surface">
                {s === "missing image" ? (
                  <span className="absolute inset-0 grid place-items-center p-4 text-center text-[20px] font-bold">MORSIQO</span>
                ) : (
                  <Image src={poster} alt="MORSIQO website" fill sizes="300px" className={`object-cover object-top ${s === "hover" ? "scale-[1.03]" : ""}`} />
                )}
              </span>
              <span className="line-clamp-2 text-[20px] font-bold">MORSIQO</span>
            </a>
          </Cell>
        ))}
      </Row>

      <Row title="Accordion">
        <Cell label="closed">
          <details className="group w-full border-y border-line-dark">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[16px] font-medium [&::-webkit-details-marker]:hidden">
              Who owns the code?
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-sm bg-raised transition-transform duration-200 group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-4 text-[16px] text-muted">You do.</p>
          </details>
        </Cell>
        <Cell label="open">
          <details open className="group w-full border-y border-line-dark">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[16px] font-medium [&::-webkit-details-marker]:hidden">
              Who owns the code?
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-sm bg-raised transition-transform duration-200 group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-4 text-[16px] text-muted">You do.</p>
          </details>
        </Cell>
      </Row>
    </main>
  );
}
