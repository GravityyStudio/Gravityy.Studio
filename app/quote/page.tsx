import type { Metadata } from "next";
import DocPage from "@/components/docs/DocPage";
import { addDays, itemsFor, todayIST, TIMELINES, type Timeline } from "@/lib/docs";
import { getContent } from "@/lib/content";

// Self-serve quotation from the estimate builder (/pricing#configurator): the services, scope and timeline the
// visitor picked, priced from the studio's price list. Nothing is saved or emailed; the visitor downloads the PDF.
export const metadata: Metadata = { title: "Your quotation", robots: { index: false, follow: false } };

const SCOPES = ["lean", "standard", "advanced"] as const;

export default async function SelfServeQuote({ searchParams }: { searchParams: Promise<{ s?: string; scope?: string; tl?: string }> }) {
  const q = await searchParams;
  const { services } = await getContent();
  const scope = SCOPES.find((x) => x === q.scope) ?? "standard";
  const timeline = (Object.keys(TIMELINES).find((x) => x === q.tl) ?? "standard") as Timeline;
  const ids = (q.s ?? "").split(",").slice(0, 20);
  const items = itemsFor(services, ids, scope);
  const today = todayIST();
  return (
    <DocPage
      note={
        items.length
          ? "Indicative quotation from the price list. We confirm the final quote after a short call."
          : "Pick services in the estimate builder to see your quotation."
      }
      doc={{
        kind: "quote",
        number: "Estimate",
        status: "draft",
        client: {},
        project: null,
        timeline,
        items,
        tax_rate: 0.18,
        notes: null,
        issued_on: today,
        due_on: addDays(today, 30),
      }}
    />
  );
}
