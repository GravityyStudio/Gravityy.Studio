import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { addDays, todayIST } from "@/lib/docs";
import DocForm from "../DocForm";

export const metadata = { title: "New document" };

export default async function NewDocument({ searchParams }: { searchParams: Promise<{ kind?: string; error?: string }> }) {
  await requireAdmin();
  const { kind: k, error } = await searchParams;
  const kind = k === "invoice" ? "invoice" : "quote";
  const { services } = await getContent();
  const today = todayIST();
  return (
    <div className="grid max-w-[1000px] gap-6">
      <h1 className="text-2xl font-medium tracking-[-0.02em]">New {kind === "quote" ? "quotation" : "invoice"}</h1>
      {error && <p className="text-sm text-[rgb(var(--danger))]">{error}</p>}
      <DocForm
        services={services}
        doc={{
          kind,
          number: "",
          status: "draft",
          client: {},
          project: null,
          timeline: "standard",
          items: [],
          tax_rate: 0.18,
          notes: null,
          issued_on: today,
          due_on: addDays(today, kind === "quote" ? 30 : 7),
        }}
      />
    </div>
  );
}
