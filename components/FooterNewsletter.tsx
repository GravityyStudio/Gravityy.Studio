"use client";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import Button from "./ui/Button";
import Honeypot from "./ui/Honeypot";

/** Footer signup: a heading, a labelled email field and a "Subscribe" button; the result is announced politely. */
export default function FooterNewsletter() {
  const { status, onSubmit, invalid } = useFormSubmit("/api/newsletter", "newsletterSchema");

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby="news-h" className="flex w-full max-w-[420px] flex-col gap-3">
      <Honeypot />
      <h2 id="news-h" className="text-[16px] font-medium text-fg">
        The Gravityy Letter
      </h2>
      <p className="-mt-1 text-[14px] text-muted">One practical idea on web, automation and growth. Monthly.</p>
      <label htmlFor="news-email" className="text-[14px] text-muted">
        Email
      </label>
      <div className="flex gap-2">
        <input
          id="news-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={invalid("email")}
          aria-describedby="news-status"
          className="input min-w-0 flex-1"
        />
        <Button type="submit" variant="accent" loading={status.pending} className="shrink-0">
          {status.pending ? "Sending…" : "Subscribe"}
        </Button>
      </div>
      <p id="news-status" aria-live="polite" className={`min-h-5 text-[14px] ${status.ok ? "text-fg" : "text-danger"}`}>
        {status.msg === "Sending…" ? "" : status.msg}
      </p>
    </form>
  );
}
