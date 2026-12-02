import type { ReactNode, MouseEvent } from "react";
import Link from "@/components/ui/SmartLink";

// accent = the blue action (primary); primary = white (on the blue band and dark panels); ghost = transparent;
// dark = near-black, for light bands. Styles and every state live in app/globals.css (.btn, .btn-*).
type Variant = "accent" | "primary" | "ghost" | "dark";
type Props = {
  children: ReactNode;
  variant?: Variant;
  href?: string;
  onClick?: (e: MouseEvent) => void;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  external?: boolean;
  /** Forces a visual state on the /states page. */
  state?: "hover" | "focus" | "active" | "disabled" | "loading" | "error";
};

const STYLES: Record<Variant, string> = {
  accent: "btn-primary",
  primary: "btn-white",
  ghost: "btn-ghost",
  dark: "btn-dark",
};

/**
 * Button, 48px tall (≥44px target), 8px radius. States: default; hover = darker fill; focus-visible = 2px ring offset
 * 3px; active = 0.98; disabled = 40% and not-allowed; loading = spinner, "Sending…"-style label from the caller,
 * aria-busy and blocked clicks; error = 2px danger inset. Keyboard: Enter/Space (native).
 */
export default function Button({ children, variant = "accent", href, onClick, type = "button", disabled, loading, className = "", external, state }: Props) {
  const cls = `btn ${STYLES[variant]} ${className}`;
  const body = (
    <>
      {(loading || state === "loading") && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
      {children}
    </>
  );

  // Internal routes → client-side navigation (no full reload).
  if (href?.startsWith("/"))
    return (
      <Link href={href} className={cls} onClick={onClick} data-state={state}>
        {body}
      </Link>
    );
  if (href)
    return (
      <a href={href} className={cls} onClick={onClick} data-state={state} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {body}
      </a>
    );
  return (
    <button
      type={type}
      onClick={loading && onClick ? (e) => e.preventDefault() : onClick}
      disabled={disabled}
      aria-busy={loading || undefined}
      data-state={state}
      className={cls}
    >
      {body}
    </button>
  );
}
