"use client";
import { useEffect, useState } from "react";

/** "Good morning, Asha!" by the visitor's own clock (the server's would be UTC); "Hello" until then. */
export default function Greeting({ name }: { name: string }) {
  const [hi, setHi] = useState("Hello");
  useEffect(() => {
    const h = new Date().getHours();
    setHi(h >= 5 && h < 12 ? "Good morning" : h >= 12 && h < 17 ? "Good afternoon" : "Good evening");
  }, []);
  return (
    <p className="relative mt-6 text-[14px] text-muted">
      {hi}
      {name ? `, ${name}` : ""}!
    </p>
  );
}
