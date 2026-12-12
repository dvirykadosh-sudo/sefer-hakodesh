"use client";

import { useState } from "react";

const OPS: { label: string; insert: string; hint: string }[] = [
  { label: "מפרש:", insert: "מפרש:רשי ", hint: "רק בפירוש של מפרש מסוים — למשל מפרש:רשי ברכת המזון" },
  { label: "תקופה:", insert: "תקופה:ראשונים ", hint: "רק פירושים מתקופה: ראשונים, אחרונים או תרגומים" },
  { label: "שורש:", insert: "שורש:", hint: "מחפש גם בלי אותיות השימוש: שורש:והברכות מוצא גם ברכות והברכות" },
  { label: "*", insert: "*", hint: "תווים כלליים: ברכ* = כל מה שמתחיל ב״ברכ״ ; ? = אות אחת" },
  { label: '"…"~5', insert: '"" ~5', hint: 'קרבה: "ברכת מזון"~5 — המילים במרחק עד 5 מילים זו מזו' },
];

/** עזרה וקיצורים לאופרטורים של החיפוש המתקדם */
export default function SearchOpsHelp({ draft, setDraft, submit }: { draft: string; setDraft: (s: string) => void; submit: (q: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2 text-sm" data-search-ops>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="press rounded-full border border-line px-3 py-1 text-xs text-muted hover:text-ink">
        🧰 חיפוש מתקדם {open ? "▴" : "▾"}
      </button>
      {open && (
        <div className="animate-pop mt-2 space-y-2 rounded-2xl border border-line bg-surface p-3">
          <div className="flex flex-wrap gap-1.5">
            {OPS.map((o) => (
              <button key={o.label} type="button" onClick={() => setDraft(`${draft.trim()} ${o.insert}`.trim())} title={o.hint} className="press rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold" data-search-op>
                {o.label}
              </button>
            ))}
          </div>
          <ul className="space-y-1 text-xs text-muted">
            {OPS.map((o) => (
              <li key={o.label}>
                <b className="text-ink">{o.label}</b> — {o.hint}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => submit(draft)} className="press rounded-full bg-accent px-4 py-1 text-xs font-bold text-bg" disabled={!draft.trim()}>
            חפשו
          </button>
        </div>
      )}
    </div>
  );
}
