"use client";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import Button from "./ui/Button";
import Honeypot from "./ui/Honeypot";

const MSG = { url: "Enter a full URL like yourcompany.com.", email: "Enter a work email like you@company.com." } as const;
type Field = keyof typeof MSG;

/**
 * The free audit (POST /api/audit, same zod schema client and server), the site's primary conversion, in the home
 * hero (#audit). States: idle → loading ("Sending…", aria-busy) → success (form replaced by a confirmation) → error
 * (message + "Try again"). Each field is checked on blur, not on every keystroke; an error gives the field a red
 * border and a message below it, tied by aria-describedby and announced politely.
 */
export default function AuditForm() {
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const form = useRef<HTMLFormElement>(null);
  const audit = useFormSubmit("/api/audit", "auditSchema", () => setDone(true));
  // A failed submit moves focus to the field that needs fixing (its message is announced via aria-describedby).
  useEffect(() => {
    const f = audit.status.field;
    if (f && !audit.status.ok) (form.current?.elements.namedItem(f) as HTMLInputElement | null)?.focus();
  }, [audit.status]);

  // On blur: validate just this field with the shared schema (zod loads on first use).
  const check = async (e: FocusEvent<HTMLInputElement>) => {
    const name = e.currentTarget.name as Field;
    const value = e.currentTarget.value;
    if (!value) return setErrors((x) => ({ ...x, [name]: undefined }));
    const { auditSchema } = await import("@/lib/schemas");
    const ok = auditSchema.shape[name].safeParse(value).success;
    setErrors((x) => ({ ...x, [name]: ok ? undefined : MSG[name] }));
  };
  // The submit's own first error (empty or invalid) shows on its field too.
  const err = (name: Field) => errors[name] ?? (audit.invalid(name) ? MSG[name] : undefined);
  const serverError = !audit.status.ok && !audit.status.pending && !audit.status.field ? audit.status.msg : "";

  if (done)
    return (
      <div id="audit" role="status" className="flex flex-col items-start gap-4 rounded-card bg-surface p-6 tab:p-8">
        <p className="text-[24px] font-bold leading-tight">Audit requested.</p>
        <p className="text-[16px] text-muted">Check your inbox in a few minutes. The report link comes from our studio address.</p>
        <Button variant="ghost" onClick={() => (setDone(false), setErrors({}))}>
          Audit another site
        </Button>
      </div>
    );

  return (
    <form
      id="audit"
      ref={form}
      onSubmit={audit.onSubmit}
      noValidate
      aria-labelledby="audit-h"
      className="flex flex-col gap-5 rounded-card bg-surface p-6 tab:p-8"
    >
      <h2 id="audit-h" className="text-[20px] font-bold leading-tight">
        Get a free audit of your site
      </h2>
      <Honeypot />
      {(["url", "email"] as const).map((name) => (
        <div key={name} className="flex flex-col gap-2">
          <label htmlFor={`audit-${name}`} className="text-[16px] font-medium">
            {name === "url" ? "Website URL" : "Work email"}
          </label>
          <input
            id={`audit-${name}`}
            name={name}
            type={name === "url" ? "url" : "email"}
            inputMode={name === "url" ? "url" : "email"}
            autoComplete={name === "url" ? "url" : "email"}
            placeholder={name === "url" ? "yourcompany.com" : "you@company.com"}
            required
            onBlur={check}
            aria-invalid={!!err(name)}
            aria-describedby={err(name) ? `audit-${name}-err` : undefined}
            className="input"
          />
          <p id={`audit-${name}-err`} aria-live="polite" className="min-h-5 text-[14px] text-danger">
            {err(name) ?? ""}
          </p>
        </div>
      ))}
      <div aria-live="polite" className={serverError ? "flex flex-wrap items-center gap-3 text-[14px] text-danger" : "sr-only"}>
        {serverError && (
          <>
            <span>{serverError}</span>
            <Button variant="ghost" onClick={() => form.current?.requestSubmit()} className="!min-h-[44px] !px-4 text-[15px]">
              Try again
            </Button>
          </>
        )}
      </div>
      <Button type="submit" variant="accent" loading={audit.status.pending} className="w-full">
        {audit.status.pending ? "Sending…" : "Send my free audit"}
      </Button>
      <p className="text-[14px] text-muted">Speed, Core Web Vitals, accessibility, SEO and on-page checks. The report arrives by email.</p>
    </form>
  );
}
