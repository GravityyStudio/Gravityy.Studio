import { LogoIcon } from "./Logo";

/** Logo mark (vector): follows the text colour, so it is black in light mode and white in dark mode. */
export default function BrandMark({ height = 24 }: { height?: number; priority?: boolean }) {
  return (
    <span className="inline-flex shrink-0 text-fg" style={{ height }}>
      <LogoIcon className="h-full w-auto" title="Gravityy Studio" />
    </span>
  );
}
