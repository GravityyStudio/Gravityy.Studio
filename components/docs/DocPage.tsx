import PrintButton from "@/components/app/PrintButton";
import AutoPrint from "./AutoPrint";
import DocSheet from "./DocSheet";
import type { Doc } from "@/lib/docs";

/** A document on its own page: download bar on screen, just the A4 sheet when printed / saved as PDF. */
export default function DocPage({ doc, print, note, children }: { doc: Doc; print?: boolean; note?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <main id="main" className="doc-print-root min-h-[100svh] pb-10 pt-28">
      <div className="mx-auto mb-6 flex max-w-[794px] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <p className="text-sm text-muted">{note ?? `${doc.kind === "quote" ? "Quotation" : "Invoice"} ${doc.number}`}</p>
        <PrintButton label="Download PDF" />
      </div>
      {children}
      <div className="overflow-x-auto px-4 print:overflow-visible print:p-0">
        <DocSheet doc={doc} gstin={process.env.STUDIO_GSTIN} />
      </div>
      <AutoPrint auto={print} />
    </main>
  );
}
