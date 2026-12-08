import Counter from "../ui/Counter";

/** Small stat tile used on dashboards: the value counts up as the tile enters view (final text always in the DOM). */
export function StatTile({ label, value, hint, delay = 0 }: { label: string; value: string; hint?: string; delay?: number }) {
  return (
    <div className="card card-lift spotlight rise relative flex flex-col gap-2 overflow-hidden p-6" style={{ animationDelay: `${delay}ms` }}>
      <p className="text-[13px] text-muted">{label}</p>
      <p className="text-[clamp(26px,3vw,36px)] font-medium tracking-[-0.03em]">
        <Counter value={value} />
      </p>
      {hint && <p className="text-[13px] text-fg/70">{hint}</p>}
    </div>
  );
}

export { default as DataTable } from "./DataTable";
