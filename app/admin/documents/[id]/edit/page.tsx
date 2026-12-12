import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/content";
import type { Doc } from "@/lib/docs";
import DocForm from "../../DocForm";

export const metadata = { title: "Edit document" };

export default async function EditDocument({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const { data } = await supabase.from("documents").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const doc = data as unknown as Doc & { id: string };
  const { services } = await getContent();
  return (
    <div className="grid max-w-[1000px] gap-6">
      <h1 className="text-2xl font-medium tracking-[-0.02em]">Edit {doc.number}</h1>
      {error && <p className="text-sm text-[rgb(var(--danger))]">{error}</p>}
      <DocForm services={services} doc={{ ...doc, tax_rate: Number(doc.tax_rate) }} />
    </div>
  );
}
