import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DocPage from "@/components/docs/DocPage";
import PayPanel from "@/components/docs/PayPanel";
import { paySchedule } from "@/lib/docs";
import { payState } from "@/lib/doc-payments";

// A quotation or invoice sent to a client: opened only through its unguessable link. Never indexed or cached.
// Once sent, it carries the payment schedule: the advance now, the balance when the studio opens it at completion.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your document", robots: { index: false, follow: false } };

export default async function ClientDoc({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ pdf?: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/.test(token)) notFound();
  const s = await payState(token);
  if (!s || s.doc.status === "void") notFound();
  const payable = ["sent", "accepted", "paid"].includes(s.doc.status) && s.total > 0;
  return (
    <DocPage doc={s.doc} print={(await searchParams).pdf === "1"}>
      {payable && <PayPanel token={token} total={s.total} advance={paySchedule(s.total, s.doc.advance_amount).advance} paid={s.paid} due={s.due} />}
    </DocPage>
  );
}
