"use client";

import Link from "next/link";
import { useState } from "react";
import { createLocalStore, useClientValue } from "@/lib/local-store";

interface Row { id: string; month: string; kind: "in" | "out"; sum: number; note: string }
const store = createLocalStore<Row[]>("sefer:maaser", [], (r) => (Array.isArray(r) ? r.filter((x): x is Row => !!x && /^\d{4}-\d\d$/.test(x.month) && (x.kind === "in" || x.kind === "out") && Number.isFinite(x.sum) && typeof x.note === "string").slice(-2000) : []));
const pct = createLocalStore<{ p: number }>("sefer:maaser-rate", { p: 10 }, (r) => ({ p: (r as { p?: unknown })?.p === 20 ? 20 : 10 }));
const nis = (n: number) => `${n.toLocaleString("he-IL", { maximumFractionDigits: 2 })} ₪`;
const FIELD = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3 text-lg";
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
const monthHe = (m: string) => new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric" }).format(new Date(`${m}-15T12:00:00`));

export default function Maaser() {
  const rows = store.use(), { p } = pct.use(), now = useClientValue(thisMonth, ""), [m, setM] = useState(""), [kind, setKind] = useState<Row["kind"]>("in"), [sum, setSum] = useState(""), [note, setNote] = useState(""), [gone, setGone] = useState<Row | null>(null);
  const income = rows.filter((r) => r.kind === "in").reduce((n, r) => n + r.sum, 0), given = rows.filter((r) => r.kind === "out").reduce((n, r) => n + r.sum, 0), due = (income * p) / 100, left = due - given;
  const months = [...new Set(rows.map((r) => r.month))].sort().reverse();
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
  return (
    <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_1.2fr]" data-maaser>
      <div className="space-y-6">
        <section className="rounded-2xl border border-line bg-surface p-7 text-center" aria-live="polite"><p className="text-lg text-muted">{!rows.length ? "עוד אין רישום" : left > 0 ? "נשאר לתת" : left < 0 ? "נתתם יותר מהמעשר ב" : "הכול ניתן"}</p><p className="font-serif text-6xl font-bold tabular-nums">{nis(Math.abs(left))}</p>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full" style={{ width: `${due ? Math.min(100, (given / due) * 100) : 0}%`, background: "var(--gold)" }} /></div><p className="mt-3 text-muted">{nis(given)} מתוך {nis(due)}</p>
          <div role="group" aria-label="כמה נותנים" className="mt-5 flex justify-center gap-2"><button type="button" className={B} aria-pressed={p === 10} onClick={() => pct.set({ p: 10 })}>עשירית</button><button type="button" className={B} aria-pressed={p === 20} onClick={() => pct.set({ p: 20 })}>חמישית</button></div></section>
        <form className="no-print space-y-4 rounded-2xl border border-line bg-surface p-6" onSubmit={(e) => { e.preventDefault(); const n = Number(sum); if (!(n > 0)) return; store.set((l) => [...l, { id: crypto.randomUUID(), month: m || now, kind, sum: Math.round(n * 100) / 100, note: note.trim() }]); setSum(""); setNote(""); setGone(null); }}>
          <div role="group" aria-label="סוג הרישום" className="flex gap-2"><button type="button" className={B} aria-pressed={kind === "in"} onClick={() => setKind("in")}>הכנסה</button><button type="button" className={B} aria-pressed={kind === "out"} onClick={() => setKind("out")}>צדקה שנתתי</button></div>
          <label className="block text-lg">סכום בשקלים<input required type="number" inputMode="decimal" min="0.01" step="0.01" max="100000000" className={FIELD} value={sum} onChange={(e) => setSum(e.target.value)} /></label>
          <label className="block text-lg">חודש<input type="month" className={FIELD} value={m || now} onChange={(e) => setM(e.target.value)} /></label>
          <label className="block text-lg">הערה<input maxLength={60} className={FIELD} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <button className="press min-h-12 w-full rounded-lg bg-accent text-lg font-bold text-bg">רישום</button>
        </form>
      </div>
      <section><h2 className="font-serif text-4xl font-bold">הרישום</h2>{!rows.length && <p className="mt-3 text-lg text-muted">עוד אין רישום.</p>}
        <div role="status">{gone && <p className="mt-3">הרישום הוסר. <button type="button" className="min-h-11 text-accent underline underline-offset-4" onClick={() => { store.set((l) => [...l, gone]); setGone(null); }}>ביטול ההסרה</button></p>}</div>
        {months.map((x) => <div key={x} className="mt-6"><h3 className="border-b border-line pb-1 font-serif text-2xl font-bold">{monthHe(x)}</h3><ul>{rows.filter((r) => r.month === x).map((r) => <li key={r.id} className="flex min-h-12 items-center gap-3 border-b border-line"><span className="flex-1 text-lg">{r.kind === "in" ? "הכנסה" : "צדקה"}{r.note && `, ${r.note}`}</span><b className="tabular-nums">{r.kind === "out" ? "−" : ""}{nis(r.sum)}</b><button type="button" className="no-print min-h-11 text-accent underline underline-offset-4" onClick={() => { setGone(r); store.set((l) => l.filter((y) => y.id !== r.id)); }}>הסרה</button></li>)}</ul></div>)}
        <p className="mt-10 leading-relaxed text-muted">מה נחשב הכנסה, אילו הוצאות מנכים ומה אפשר לתת מכספי מעשר: בזה יש דעות ומנהגים, ושואלים רב. <Link href="/study/Shulchan_Arukh,_Yoreh_De'ah.249" className="text-accent underline underline-offset-4">שולחן ערוך, יורה דעה, סימן רמ״ט</Link></p></section>
    </div>
  );
}
