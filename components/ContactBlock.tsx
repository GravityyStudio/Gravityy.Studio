"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/SmartLink";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import Button from "./ui/Button";
import Honeypot from "./ui/Honeypot";

const BENEFITS = [
  ["Clear next steps", "A dated plan and a fixed price before any build starts."],
  ["Free audit first", "Not sure where to start? Send your site and get a report by email in minutes."],
] as const;
const FIELDS = [
  { name: "name", label: "How should we call you?", type: "text", auto: "name", ph: "Your name" },
  { name: "email", label: "E-mail", type: "email", auto: "email", ph: "you@company.com" },
] as const;

/**
 * "Let's talk": a black section with the giant heading, the subline and two benefits, and a white form card
 * (POST /api/contact, the shared contactSchema). Labels sit above pill inputs; a failed submit focuses the field to
 * fix, whose message is tied by aria-describedby; sending → success, or the error with the button to try again.
 */
export default function ContactBlock({ id = "project" }: { id?: string }) {
  const [sent, setSent] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const { status, onSubmit, invalid } = useFormSubmit("/api/contact", "contactSchema", (d) => setSent(d.name));
  const err = (f: string) => (invalid(f) ? status.msg : "");
  useEffect(() => {
    if (status.field && !status.ok) (form.current?.elements.namedItem(status.field) as HTMLElement | null)?.focus();
  }, [status]);
  const serverError = !status.ok && !status.pending && !status.field && status.msg && status.msg !== "Sending…" ? status.msg : "";

  return (
    <section id={id} data-theme="dark" aria-labelledby={`${id}-h`} className="py-section">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-x-8">
        <div className="flex flex-col justify-between gap-12 lg:col-span-6">
          <div>
            <h2 id={`${id}-h`} data-split="scroll" className="display-lg">
              Let&apos;s talk
            </h2>
            <p data-reveal className="mt-8 max-w-[22ch] text-[clamp(24px,2.4vw,34px)] font-medium leading-[1.15] tracking-[-0.02em]">
              Have an idea in mind? <span className="text-muted">Website, app or automation, let&apos;s make it real.</span>
            </p>
          </div>
          <ul data-stagger className="grid gap-8 sm:grid-cols-2">
            {BENEFITS.map(([t, d]) => (
              <li key={t}>
                <p className="flex items-center gap-2 text-[18px] font-semibold">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                  {t}
                </p>
                <p className="mt-2 max-w-[34ch] text-[15px] text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>

        <div data-theme="light" className="rounded-[var(--r-2xl)] p-6 sm:p-10 lg:col-span-6 lg:col-start-7">
          {sent ? (
            <div role="status" className="flex min-h-[420px] flex-col items-start justify-center gap-4">
              <p className="text-[30px] font-semibold leading-tight tracking-[-0.02em]">Thanks, {sent}.</p>
              <p className="text-[16px] text-muted">Your message is with us. We reply by email with the next steps.</p>
              <Button variant="ghost" onClick={() => setSent(null)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form ref={form} onSubmit={onSubmit} noValidate aria-labelledby={`${id}-form-h`} className="flex flex-col gap-5">
              <h3 id={`${id}-form-h`} className="text-[30px] font-semibold leading-tight tracking-[-0.02em]">
                Have a project <span className="text-muted">in mind?</span>
              </h3>
              <Honeypot />
              {FIELDS.map((f) => (
                <div key={f.name} className="flex flex-col gap-2">
                  <label htmlFor={`${id}-${f.name}`} className="text-[14px] font-medium">
                    {f.label}
                  </label>
                  <input
                    id={`${id}-${f.name}`}
                    name={f.name}
                    type={f.type}
                    autoComplete={f.auto}
                    placeholder={f.ph}
                    required
                    aria-invalid={invalid(f.name)}
                    aria-describedby={err(f.name) ? `${id}-${f.name}-err` : undefined}
                    className="input"
                  />
                  {err(f.name) && (
                    <p id={`${id}-${f.name}-err`} className="text-[14px] text-danger">
                      {err(f.name)}
                    </p>
                  )}
                </div>
              ))}
              <div className="flex flex-col gap-2">
                <label htmlFor={`${id}-message`} className="text-[14px] font-medium">
                  Message
                </label>
                <textarea
                  id={`${id}-message`}
                  name="message"
                  rows={5}
                  maxLength={5000}
                  placeholder="A line or two about the project"
                  required
                  aria-invalid={invalid("message")}
                  aria-describedby={err("message") ? `${id}-message-err` : undefined}
                  className="input resize-y"
                />
                {err("message") && (
                  <p id={`${id}-message-err`} className="text-[14px] text-danger">
                    {err("message")}
                  </p>
                )}
              </div>
              <p aria-live="polite" className={serverError ? "text-[14px] text-danger" : "sr-only"}>
                {serverError}
              </p>
              <Button type="submit" variant="accent" loading={status.pending} className="w-full">
                {status.pending ? "Sending…" : serverError ? "Try again" : "Send message"}
              </Button>
              <p className="text-[14px] text-muted">
                By sending, you agree to our{" "}
                <Link href="/privacy" className="underline underline-offset-4">
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
