"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import Link from "@/components/ui/SmartLink";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import { useCurrency } from "@/hooks/useCurrency";
import { CURRENCIES, CURRENCY_LIST, fmtMoney, fromINR, niceRound, type Currency } from "@/lib/currency";
import { useContent } from "./ContentProvider";
import Button from "./ui/Button";
import Honeypot from "./ui/Honeypot";

const BUILD = ["Website", "Web app", "Mobile app", "Automation", "Branding & design", "Something else"];
const NEED = ["A new build from scratch", "A redesign of what I have", "Fixes and improvements", "Ongoing growth and support"];
// Where the client is based → the currency the budget is asked in (and the site's prices are shown in).
const PLACES: [string, Currency][] = [...CURRENCY_LIST.map((c): [string, Currency] => [CURRENCIES[c].place, c]), ["Somewhere else", "USD"]];
// Budget bands are set in INR; other currencies get the same bands converted and rounded to clean figures.
const BANDS = [50_000, 2_00_000, 5_00_000];
const INR_BUDGET = ["Under ₹50,000", "₹50,000 – ₹2 lakh", "₹2 – 5 lakh", "Above ₹5 lakh"];
const WHEN = ["As soon as possible", "In 1–2 months", "In 3–6 months", "I'm flexible"];
const STEPS = [
  "Where are you based?",
  "What do you want to build?",
  "What do you need?",
  "What's your budget?",
  "When do you want to launch?",
  "Where should we send the plan?",
];

type Answers = { place: string; build: string[]; need: string; notes: string; budget: number; when: string };
const EMPTY: Answers = { place: "", build: [], need: "", notes: "", budget: -1, when: "" };

/**
 * The enquiry as a short conversation: one question at a time (where, what, what for, budget, timing), then name,
 * email and mobile. Where you are sets the currency for the budget and for prices across the site. Single-choice questions move on when picked; Back keeps every answer. The answers are written into the
 * message, so the same /api/contact endpoint, schema and CRM intake are used.
 */
export default function ContactSteps({ id }: { id: string }) {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(EMPTY);
  const [cur, setCur] = useCurrency();
  const { fx } = useContent();
  const place = a.place || PLACES.find(([, c]) => c === cur)![0]; // preselected from the visitor's location
  const budgets =
    cur === "INR"
      ? INR_BUDGET
      : (() => {
          const [x, y, z] = BANDS.map((b) => fmtMoney(niceRound(fromINR(b, cur, fx)), cur));
          return [`Under ${x}`, `${x} – ${y}`, `${y} – ${z}`, `Above ${z}`];
        })();
  const [sent, setSent] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const { status, onSubmit, invalid } = useFormSubmit("/api/contact", "contactSchema", (d) => setSent(d.name));
  const err = (f: string) => (invalid(f) ? status.msg : "");
  const serverError = !status.ok && !status.pending && !status.field && status.msg && status.msg !== "Sending…" ? status.msg : "";

  // Each new question takes focus, so keyboard and screen-reader users land on it (not on first render).
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step]);
  useEffect(() => {
    if (status.field && !status.ok) (form.current?.elements.namedItem(status.field) as HTMLElement | null)?.focus();
  }, [status]);

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const pick = <K extends "need" | "budget" | "when">(k: K, v: Answers[K], auto = true) => {
    setA((p) => ({ ...p, [k]: v }));
    if (auto) setTimeout(next, 220); // a beat to see the choice land
  };
  const message = [
    `Based in: ${place} (${cur})`,
    `Wants to build: ${a.build.join(", ")}`,
    `Needs: ${a.need}`,
    `Budget: ${a.budget < 0 || a.budget > 3 ? "Not sure yet" : budgets[a.budget] + (cur === "INR" ? "" : ` (≈ ${INR_BUDGET[a.budget]})`)}`,
    `Launch: ${a.when}`,
    a.notes.trim() && `\nNotes: ${a.notes.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");

  if (sent)
    return (
      <div role="status" className="dash-in flex min-h-[420px] flex-col items-start justify-center gap-4">
        <p className="text-[30px] font-semibold leading-tight tracking-[-0.02em]">Thanks, {sent}.</p>
        <p className="text-[16px] text-muted">Your brief is with us. We reply by email with a scoped plan and a fixed price.</p>
        <Button
          variant="ghost"
          onClick={() => {
            setSent(null);
            setA(EMPTY);
            setStep(0);
          }}
        >
          Start another enquiry
        </Button>
      </div>
    );

  const chip = (label: string, on: boolean, onClick: () => void, multi = false) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex min-h-[52px] items-center justify-between gap-3 rounded-[18px] border px-5 py-3 text-left text-[16px] transition-colors duration-200 ${on ? "border-[rgb(var(--fg))] bg-[rgb(var(--fg))] text-bg" : "border-line hover:border-[rgb(var(--fg))]"}`}
    >
      {label}
      <span
        aria-hidden="true"
        className={`grid h-5 w-5 shrink-0 place-items-center ${multi ? "rounded-md" : "rounded-full"} border ${on ? "border-bg bg-bg text-fg" : "border-line"}`}
      >
        {on && <Check size={13} strokeWidth={3} />}
      </span>
    </button>
  );

  return (
    <div className="flex min-h-[460px] flex-col">
      {/* progress */}
      <div className="mb-8 flex items-center gap-4">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            aria-label="Previous question"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:bg-raised"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
        ) : null}
        <div className="flex-1">
          <p className="mb-2 font-mono text-[12px] uppercase tracking-[0.12em] text-muted">
            Step {step + 1} of {STEPS.length}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-raised" aria-hidden="true">
            <div
              className="h-full rounded-full bg-[rgb(var(--fg))] transition-[width] duration-500 ease-out"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div key={step} className="dash-in flex flex-1 flex-col">
        <h3
          ref={heading}
          tabIndex={-1}
          id={`${id}-form-h`}
          className="mb-6 text-[clamp(26px,2.6vw,32px)] font-semibold leading-tight tracking-[-0.02em] outline-none"
        >
          {STEPS[step]}
        </h3>

        {step === 0 && (
          <>
            <p className="-mt-3 mb-5 text-[15px] text-muted">We&apos;ll show prices and budgets in your currency.</p>
            <div role="group" aria-labelledby={`${id}-form-h`} className="grid gap-3 sm:grid-cols-2">
              {PLACES.map(([label, c]) =>
                chip(`${label} · ${c}`, place === label, () => {
                  setCur(c);
                  setA((p) => ({ ...p, place: label }));
                  setTimeout(next, 220);
                }),
              )}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <p className="-mt-3 mb-5 text-[15px] text-muted">Pick all that apply.</p>
            <div role="group" aria-labelledby={`${id}-form-h`} className="grid gap-3 sm:grid-cols-2">
              {BUILD.map((b) =>
                chip(
                  b,
                  a.build.includes(b),
                  () => setA((p) => ({ ...p, build: p.build.includes(b) ? p.build.filter((x) => x !== b) : [...p.build, b] })),
                  true,
                ),
              )}
            </div>
            <Button variant="accent" onClick={next} disabled={!a.build.length} className="mt-8 w-full">
              Next
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <div role="group" aria-labelledby={`${id}-form-h`} className="grid gap-3">
              {NEED.map((n) => chip(n, a.need === n, () => pick("need", n, false)))}
            </div>
            <label htmlFor={`${id}-notes`} className="mt-6 text-[14px] font-medium">
              Anything else we should know? <span className="text-muted">(optional)</span>
            </label>
            <textarea
              id={`${id}-notes`}
              rows={3}
              maxLength={4000}
              value={a.notes}
              onChange={(e) => setA((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Your current site, a deadline, sites you like…"
              className="input mt-2 resize-y"
            />
            <Button variant="accent" onClick={next} disabled={!a.need} className="mt-8 w-full">
              Next
            </Button>
          </>
        )}

        {step === 3 && (
          <div role="group" aria-labelledby={`${id}-form-h`} className="grid gap-3">
            {[...budgets, "Not sure yet"].map((b, i) => chip(b, a.budget === i, () => pick("budget", i)))}
          </div>
        )}

        {step === 4 && (
          <div role="group" aria-labelledby={`${id}-form-h`} className="grid gap-3">
            {WHEN.map((w) => chip(w, a.when === w, () => pick("when", w)))}
          </div>
        )}

        {step === 5 && (
          <form ref={form} onSubmit={onSubmit} noValidate aria-labelledby={`${id}-form-h`} className="flex flex-col gap-5">
            <Honeypot />
            <input type="hidden" name="message" value={message} />
            {(
              [
                ["name", "Your name", "text", "name", "Your name", true],
                ["email", "Email", "email", "email", "you@company.com", true],
                ["phone", "Mobile number", "tel", "tel", "+91 98765 43210", false],
              ] as const
            ).map(([name, label, type, auto, ph, req]) => (
              <div key={name} className="flex flex-col gap-2">
                <label htmlFor={`${id}-${name}`} className="text-[14px] font-medium">
                  {label} {!req && <span className="text-muted">(optional)</span>}
                </label>
                <input
                  id={`${id}-${name}`}
                  name={name}
                  type={type}
                  autoComplete={auto}
                  placeholder={ph}
                  required={req}
                  aria-invalid={invalid(name)}
                  aria-describedby={err(name) ? `${id}-${name}-err` : undefined}
                  className="input"
                />
                {err(name) && (
                  <p id={`${id}-${name}-err`} className="text-[14px] text-danger">
                    {err(name)}
                  </p>
                )}
              </div>
            ))}
            <p aria-live="polite" className={serverError ? "text-[14px] text-danger" : "sr-only"}>
              {serverError}
            </p>
            <Button type="submit" variant="accent" loading={status.pending} className="w-full">
              {status.pending ? "Sending…" : serverError ? "Try again" : "Send enquiry"}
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
  );
}
