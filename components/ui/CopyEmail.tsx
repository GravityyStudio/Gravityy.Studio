"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** An email address as a mailto link with a copy-to-clipboard pill beside it; the result is announced politely. */
export default function CopyEmail({ email, label }: { email: string; label: string }) {
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    setTimeout(() => setCopied(null), 2000);
  };
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[14px] text-muted">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <a href={`mailto:${email}`} className="break-all text-[clamp(24px,3vw,40px)] font-semibold tracking-[-0.03em] underline-offset-8 hover:underline">
          {email}
        </a>
        <button type="button" onClick={copy} className="btn btn-ghost !min-h-[44px] !px-4 text-[14px]">
          {copied === "ok" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied === "ok" ? "Copied" : "Copy"}
          <span className="sr-only"> {email}</span>
        </button>
        <span aria-live="polite" className="sr-only">
          {copied === "ok" ? "Email address copied" : copied === "fail" ? "Copy failed; select the address instead" : ""}
        </span>
      </div>
    </div>
  );
}
