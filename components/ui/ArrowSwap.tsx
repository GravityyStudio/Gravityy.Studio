import { ArrowUpRight, type LucideIcon } from "lucide-react";

/**
 * An arrow that slips out of its box and is replaced by a second one sliding in, when its link (marked
 * `group/arrow`) is hovered or focused. Size it with font-size; it is 1em square.
 */
export default function ArrowSwap({ icon: Icon = ArrowUpRight, className = "" }: { icon?: LucideIcon; className?: string }) {
  const base = "col-start-1 row-start-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
  return (
    <span aria-hidden="true" className={`inline-grid h-[1em] w-[1em] overflow-hidden ${className}`}>
      <Icon
        size="1em"
        strokeWidth={1.75}
        className={`${base} group-hover/arrow:-translate-y-full group-hover/arrow:translate-x-full group-focus-visible/arrow:-translate-y-full group-focus-visible/arrow:translate-x-full`}
      />
      <Icon
        size="1em"
        strokeWidth={1.75}
        className={`${base} -translate-x-full translate-y-full group-hover/arrow:translate-x-0 group-hover/arrow:translate-y-0 group-focus-visible/arrow:translate-x-0 group-focus-visible/arrow:translate-y-0`}
      />
    </span>
  );
}
