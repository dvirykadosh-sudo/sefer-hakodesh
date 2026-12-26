"use client";
import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
type N = { n: string; k: "sick" | "other" };
const store = createLocalStore<N[]>("sefer:prayer-names", [], (r) => (Array.isArray(r) ? r.filter((x): x is N => typeof x?.n === "string" && (x.k === "sick" || x.k === "other")).map((x) => ({ n: x.n.slice(0, 60), k: x.k })).slice(0, 80) : []));
/** שמות לתפילה: מופיעים במקום הבקשה, ונשמרים במכשיר בלבד */
export default function PrayerNames({ k }: { k: N["k"] }) {
  const all = store.use(), l = all.filter((x) => x.k === k), [v, setV] = useState("");
  const what = k === "sick" ? "שמות לרפואה" : "שמות לבקשות אחרות";
  return <details className="no-print my-2 border-s-2 border-gold ps-4 font-sans text-base" data-names={k}><summary className="min-h-11 cursor-pointer py-2">{l.length ? <span className="font-serif text-xl">{l.map((x) => x.n).join(", ")}</span> : what}</summary>
    <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); const n = v.trim(); if (n) { store.set((p) => [...p.filter((x) => x.n !== n || x.k !== k), { n: n.slice(0, 60), k }]); setV(""); } }}><label>{what}: שם ושם האם<input value={v} maxLength={60} onChange={(e) => setV(e.target.value)} className="mt-1 block min-h-11 w-60 rounded-lg border border-line bg-surface px-3" /></label><button className="btn btn-2">הוספה</button></form>
    {l.length > 0 && <ul className="mt-2">{l.map((x) => <li key={x.n} className="flex items-center gap-3">{x.n}<button type="button" className="min-h-11 px-2 text-accent underline" aria-label={`הסרת ${x.n}`} onClick={() => store.set((p) => p.filter((y) => y !== x))}>הסרה</button></li>)}</ul>}<p className="text-muted">הרשימה נשמרת רק במכשיר הזה. ממלאים אותה לפני התפילה.</p></details>;
}
