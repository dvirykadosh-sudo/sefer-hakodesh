"use client";

import { countOf } from "@/lib/count";
import Link from "next/link";
import { useState } from "react";
import { MARK_COLORS, sifreiMarks } from "@/lib/sifrei-prefs";
import { useClientValue } from "@/lib/local-store";

/** כל הסימונים וההערות מספרי הקודש, עם סינון והעתקה */
export default function MarksList() {
  const marks = sifreiMarks.use();
  const ready = useClientValue(() => true, false);
  const [c, setC] = useState("");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  if (!ready) return <div className="shimmer mt-8 h-40 rounded-xl" aria-hidden />;
  const all = Object.entries(marks).sort((a, b) => b[1].at - a[1].at);
  const list = all.filter(([, m]) => (!c || (c === "note" ? !!m.note : m.c === c)) && (!q || `${m.text} ${m.note ?? ""} ${m.title}`.includes(q)));
  if (!all.length) return <p className="mt-10 text-lg text-muted">עוד לא סימנתם פסקאות. בקריאת מאמר לוחצים על פסקה, ובוחרים צבע או כותבים הערה. <Link href="/sifrei" className="font-semibold text-accent underline underline-offset-4">לספרי הקודש</Link></p>;
  const copy = () => navigator.clipboard.writeText(list.map(([k, m]) => `${m.title}\n${m.text}${m.note ? `\nהערה: ${m.note}` : ""}`).join("\n\n")).then(() => setMsg("הועתק"), () => setMsg("ההעתקה נכשלה"));
  return (
    <div data-marks>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש בסימונים" aria-label="חיפוש בסימונים" className="min-h-11 rounded-lg border px-3" />
        <select value={c} onChange={(e) => setC(e.target.value)} aria-label="סינון" className="min-h-11 rounded-lg border px-3"><option value="">הכול</option><option value="note">עם הערה</option>{MARK_COLORS.map(([id, he]) => <option key={id} value={id}>{he}</option>)}</select>
        <button type="button" onClick={copy} className="press min-h-11 rounded-lg border border-line bg-surface px-4 font-semibold hover:border-accent">העתקת הרשימה</button>
        <span role="status" className="text-muted">{msg || countOf(list.length, "סימונים")}</span>
      </div>
      <ul className="mt-6 border-t border-line">
        {list.map(([k, m]) => (
          <li key={k} className="border-b border-line py-5">
            <Link href={`/sifrei/${k.replace(/\/(b\d+)$/, "#$1")}`} className="group block">
              <span className="text-sm text-muted">{m.title}</span>
              <span className="mt-1 block border-s-4 ps-4 font-serif text-lg leading-relaxed group-hover:text-accent" style={{ borderColor: m.c ? `var(--hl-${m.c})` : "var(--line)" }}>{m.text}</span>
              {m.note && <span className="mt-2 block">הערה: {m.note}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
