"use client";
import { useSyncExternalStore } from "react";
import { REGION_COOKIE } from "@/lib/billing";
import { CURRENCY_COOKIE, isCurrency, type Currency } from "@/lib/currency";

const EVENT = "currencychange";
const read = (): Currency => {
  const v = document.cookie.match(new RegExp(`(?:^|; )${CURRENCY_COOKIE}=([^;]*)`))?.[1];
  return isCurrency(v) ? v : "INR";
};
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

/**
 * The visitor's display currency: set at the edge from their country (proxy.ts), changed by the contact form's
 * "Where are you based?". Pages are static, so it is read in the browser; the server render shows INR.
 */
export function useCurrency(): [Currency, (c: Currency) => void] {
  const c = useSyncExternalStore(subscribe, read, () => "INR" as Currency);
  const set = (next: Currency) => {
    const age = 60 * 60 * 24 * 30;
    document.cookie = `${CURRENCY_COOKIE}=${next}; path=/; max-age=${age}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    // billing follows: India pays in INR (Razorpay), everyone else in USD (Stripe)
    document.cookie = `${REGION_COOKIE}=${next === "INR" ? "IN" : "GLOBAL"}; path=/; max-age=${age}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    window.dispatchEvent(new Event(EVENT));
  };
  return [c, set];
}
