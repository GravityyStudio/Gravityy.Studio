/** Shown the moment a dashboard link is clicked, while the server renders the section; the frame stays put. */
export default function DashLoading() {
  return (
    <div role="status" aria-label="Loading" className="dash-in grid gap-4">
      <div className="h-28 animate-pulse rounded-[22px] bg-raised" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-[22px] bg-raised" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-[22px] bg-raised" />
    </div>
  );
}
