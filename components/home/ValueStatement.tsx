/** Statement: one centred sentence whose words fill in as it scrolls through the view (data-fill), a phrase in green. */
export default function ValueStatement() {
  return (
    <section data-theme="light" aria-label="How we work after launch" className="py-section">
      <div className="container-x">
        <p data-fill className="mx-auto max-w-[30ch] text-center text-[clamp(28px,3.6vw,52px)] font-medium leading-[1.15] tracking-[-0.03em]">
          Launching is just the beginning. We stay with you <span className="text-[rgb(var(--brand-green-ink))]">after launch</span>, keep your product fast,
          safe and up to date, and help it grow with automation built for your business.
        </p>
      </div>
    </section>
  );
}
