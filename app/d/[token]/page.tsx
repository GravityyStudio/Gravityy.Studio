import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DocPage from "@/components/docs/DocPage";
import type { Doc } from "@/lib/docs";
import { createSupabaseService } from "@/lib/supabase/service";

// A quotation or invoice sent to a client: opened only through its unguessable link. Never indexed or cached.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your document", robots: { index: false, follow: false } };

export default async function ClientDoc({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ pdf?: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/.test(token)) notFound();
  const { data } = await createSupabaseService()
    .from("documents")
    .select("kind, number, status, client, project, timeline, items, tax_rate, notes, issued_on, due_on")
    .eq("token", token)
    .neq("status", "void")
    .maybeSingle();
  if (!data) notFound();
  return <DocPage doc={data as unknown as Doc} print={(await searchParams).pdf === "1"} />;
}
