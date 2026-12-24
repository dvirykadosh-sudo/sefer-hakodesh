"use client";

import { useState } from "react";
import { loadQuote } from "@/lib/quote-cache";

/** הלשון המלאה של שיטה, מתוך המקור. מתחיל להיטען כשמתקרבים לכפתור */
export default function FullQuote({ refKey }: { refKey: string }) {
  const [open, setOpen] = useState(false);
  const [r, setR] = useState<{ html?: string; error?: string } | null>(null);
  const load = () => void loadQuote(refKey).then(setR);
  return (
    <div className="mt-1">
      <button type="button" aria-expanded={open} onPointerEnter={load} onFocus={load} onClick={() => (load(), setOpen((v) => !v))} className="press text-sm font-semibold text-accent hover:underline" data-full-quote>
        {open ? "הסתרת הלשון המלאה" : "הלשון המלאה"}
      </button>
      {open && (r?.html ? <div className="scrollbar-thin mt-2 max-h-72 overflow-y-auto rounded-lg bg-surface-2 p-3 font-serif leading-relaxed sefaria-html" tabIndex={0} role="region" aria-label="הלשון המלאה" dangerouslySetInnerHTML={{ __html: r.html }} /> : r?.error ? <p role="alert" className="mt-1 text-sm">{r.error} <button type="button" className="underline" onClick={load}>לנסות שוב</button></p> : <p className="shimmer mt-2 h-16 rounded-lg" aria-label="טוען" />)}
    </div>
  );
}
