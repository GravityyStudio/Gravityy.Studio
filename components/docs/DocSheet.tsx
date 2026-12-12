import Image from "next/image";
import mark from "@/public/brand/gravityy-mark-white.png";
import { TIMELINES, fmtDate, money, totals, type Doc } from "@/lib/docs";

// The quotation / invoice template as one A4 sheet (794 × 1123 px at 96 dpi). Fixed light colours: it is a
// printed document, not part of the dark site theme. Avoid <header>/<footer> here: print CSS hides those.
const LIME = "#b2f911";
// The logo file is the white mark for the dark site; invert + hue-rotate turns it black and keeps the green bar green.
const onWhite = { filter: "invert(1) hue-rotate(180deg)" };

const QUOTE_TERMS = [
  "Quote valid for 30 days.",
  "Priority delivery adds 30%; a flexible timeline gets 10% off.",
  "Two revision rounds included per stage.",
  "Hosting, domain and third-party licences are billed separately.",
  "Work begins once the advance is received.",
];

function Line({ children }: { children?: React.ReactNode }) {
  return children ? <p>{children}</p> : null;
}

export default function DocSheet({ doc, gstin }: { doc: Doc; gstin?: string }) {
  const quote = doc.kind === "quote";
  const t = totals(doc);
  const tl = TIMELINES[doc.timeline];
  const c = doc.client;
  const paid = doc.status === "paid";

  return (
    <article
      className="doc-sheet relative mx-auto flex min-h-[1123px] w-[794px] flex-col overflow-hidden bg-white font-sans text-[13px] leading-snug text-[#0e0e0e]"
      aria-label={`${quote ? "Quotation" : "Invoice"} ${doc.number}`}
    >
      {/* watermark */}
      <Image
        src={mark}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] w-[560px] -translate-x-1/2 -translate-y-1/2 opacity-[0.05]"
        style={onWhite}
      />

      <div className="relative flex-1 px-12 pt-8">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <Image src={mark} alt="" aria-hidden="true" className="h-[52px] w-auto" style={onWhite} />
            <div>
              <p className="font-display text-[32px] font-bold leading-none tracking-[0.02em]">GRAVITYY</p>
              <p className="mt-1.5 text-center text-[13px] font-semibold tracking-[1.1em]">STUDIO</p>
            </div>
          </div>
          <div className="text-right">
            <h1 className="font-display text-[34px] font-bold leading-none tracking-[-0.01em]">{quote ? "QUOTATION" : "INVOICE"}</h1>
            <div className="ml-auto mt-2 h-[4px] w-full" style={{ background: LIME }} />
            <dl className="mt-2 space-y-0 text-[13px]">
              <div>
                <dt className="inline">{quote ? "Quote No: " : "Invoice No: "}</dt>
                <dd className="inline">{doc.number}</dd>
              </div>
              <div>
                <dt className="inline">Date: </dt>
                <dd className="inline">{fmtDate(doc.issued_on)}</dd>
              </div>
              {doc.due_on && (
                <div>
                  <dt className="inline">{quote ? "Valid Until: " : "Due Date: "}</dt>
                  <dd className="inline">{fmtDate(doc.due_on)}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="h-[7px] w-[90px] -skew-x-[30deg]" style={{ background: LIME }} />
          <div className="h-[7px] flex-1 bg-[#0e0e0e]" />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-10 text-[13px] leading-normal">
          <div>
            <p className="text-[16px] font-bold">FROM</p>
            <p className="mt-1 text-[16px] font-bold">Gravityy Studio</p>
            <p>Based in India</p>
            <p>sales@gravityystudio.com</p>
            <p>www.gravityystudio.com</p>
            {gstin && <p>GSTIN: {gstin}</p>}
          </div>
          <div>
            <p className="text-[16px] font-bold">{quote ? "PREPARED FOR" : "BILL TO"}</p>
            {c.name ? (
              <>
                <p className="mt-1 text-[16px] font-bold">{c.name}</p>
                <Line>{c.company}</Line>
                <Line>{c.address}</Line>
                <Line>{c.email && `Email: ${c.email}`}</Line>
                <Line>{c.phone && `Phone: ${c.phone}`}</Line>
                <Line>{c.gstin && `GSTIN: ${c.gstin}`}</Line>
              </>
            ) : (
              <div className="mt-2 space-y-3">
                {["Name", "Company", "Email / Phone"].map((l) => (
                  <p key={l} className="flex gap-2">
                    {l}: <span className="flex-1 border-b border-[#0e0e0e]/40" />
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="mt-5 rounded-lg bg-[#0e0e0e] px-5 py-2.5 text-center text-[15px] font-bold text-white">
          {doc.project ? `Project: ${doc.project}  |  ` : ""}Timeline: {tl.label} ({tl.weeks})
        </p>

        <table className="mt-4 w-full border-collapse text-[12px]">
          <thead>
            <tr className="bg-[#0e0e0e] text-left text-white">
              {["#", "SERVICE", "SCOPE", "DESCRIPTION", "AMOUNT (₹)"].map((h, i) => (
                <th key={h} className={`whitespace-nowrap px-3 py-2 font-bold ${i === 4 ? "text-right" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doc.items.map((it, i) => (
              <tr key={i} className={`border border-[#0e0e0e]/20 ${i % 2 ? "bg-[#f4f4f1]/80" : "bg-white/80"}`}>
                <td className="w-8 border-r border-[#0e0e0e]/20 px-3 py-2 text-center">{i + 1}</td>
                <td className="border-r border-[#0e0e0e]/20 px-3 py-2">{it.service}</td>
                <td className="border-r border-[#0e0e0e]/20 px-3 py-2">{it.scope}</td>
                <td className="border-r border-[#0e0e0e]/20 px-3 py-2">{it.description}</td>
                <td className="px-3 py-2 text-right tabular-nums">{Number(it.amount).toLocaleString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <table className="ml-auto mt-4 w-[430px] border-collapse text-[13px]">
          <tbody>
            {(
              [
                ["Subtotal", money(t.subtotal)],
                [`Timeline Adjustment (${tl.label})`, money(t.adjustment)],
                ...(doc.tax_rate ? [[`GST @ ${Math.round(doc.tax_rate * 100)}%`, money(t.tax)]] : []),
              ] as [string, string][]
            ).map(([k, v]) => (
              <tr key={k} className="border border-[#0e0e0e]/30 bg-white/80">
                <td className="px-4 py-1.5 font-medium">{k}</td>
                <td className="border-l border-[#0e0e0e]/30 px-4 py-1.5 text-right font-bold tabular-nums">{v}</td>
              </tr>
            ))}
            <tr className="border border-[#0e0e0e]/30 text-[17px] font-bold" style={{ background: LIME }}>
              <td className="px-4 py-2">{quote ? "GRAND TOTAL" : paid ? "TOTAL PAID" : "BALANCE DUE"}</td>
              <td className="border-l border-[#0e0e0e]/30 px-4 py-2 text-right tabular-nums">{money(t.total)}</td>
            </tr>
          </tbody>
        </table>

        {quote ? (
          <>
            <div className="mt-5 rounded-lg bg-[#f1f1ee] px-5 py-2.5 text-center">
              <p className="text-[15px] font-bold">PAYMENT SCHEDULE</p>
              <p className="mt-0.5 text-[13px]">50% Advance on approval · 30% on design sign-off · 20% before launch.</p>
            </div>
            <p className="mt-4 text-[14px] font-bold">TERMS &amp; CONDITIONS</p>
            <ol className="mt-1 list-decimal pl-5 text-[12px]">
              {QUOTE_TERMS.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            {doc.notes && <p className="mt-3 whitespace-pre-line text-[12.5px]">{doc.notes}</p>}
            <div className="mt-6 flex items-end justify-between pb-6 text-[13px]">
              <div className="w-[260px]">
                <p className="font-bold">Accepted by Client</p>
                <div className="mt-7 border-b border-[#0e0e0e]" />
                <p className="mt-3 flex gap-2">
                  Name: <span className="flex-1 border-b border-[#0e0e0e]/50" />
                </p>
                <p className="mt-3 flex gap-2">
                  Date: <span className="flex-1 border-b border-[#0e0e0e]/50" />
                </p>
              </div>
              <div className="w-[200px] text-right">
                <p className="font-bold">For Gravityy Studio</p>
                <div className="mt-9 border-b border-[#0e0e0e]" />
                <p className="mt-2">Authorised Signatory</p>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-6 space-y-5 pb-6 text-[13px]">
            <div>
              <p className="inline-block border-b-[3px] pb-0.5 text-[16px] font-bold" style={{ borderColor: LIME }}>
                Notes
              </p>
              <p className="mt-2 whitespace-pre-line">{doc.notes || "Thanks for your business."}</p>
            </div>
            <div>
              <p className="inline-block border-b-[3px] pb-0.5 text-[16px] font-bold" style={{ borderColor: LIME }}>
                Terms &amp; Conditions
              </p>
              <p className="mt-2">
                {paid
                  ? "Paid in full. Thank you."
                  : `Payment is due${doc.due_on ? ` by ${fmtDate(doc.due_on)}` : " on receipt"}. Hosting, domain and third-party licences are billed separately.`}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="relative bg-[#0e0e0e] px-12 py-4 text-center text-[14px] font-medium text-white">
        {quote ? "We design. We build. We automate." : "Build Digital. Move Forward."} &nbsp;|&nbsp; www.gravityystudio.com &nbsp;|&nbsp;
        sales@gravityystudio.com
      </div>
    </article>
  );
}
