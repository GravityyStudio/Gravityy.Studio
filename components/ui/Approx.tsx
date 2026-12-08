"use client";
import { useContent } from "@/components/ContentProvider";
import { useCurrency } from "@/hooks/useCurrency";
import { approxCurrency, fmtMoney, fromINR } from "@/lib/currency";

/** "≈ £1,650": an INR price in the visitor's currency (USD for visitors in India), at the daily rate. */
export default function Approx({ inr }: { inr: number }) {
  const { fx } = useContent();
  const c = approxCurrency(useCurrency()[0]);
  return <>≈ {fmtMoney(fromINR(inr, c, fx), c)}</>;
}
