"use client";

import { sure } from "@/lib/sure";
import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { dayKey } from "@/lib/stats";
import { copyText } from "@/lib/toast";

interface Circle { title: string; members: { name: string; days: string[] }[] }
const store = createLocalStore<Circle>("sefer:family", { title: "", members: [] });
const lastDays = (n: number) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return d; });

/** מעגל לימוד: לוח משותף לבני הבית או לקבוצה, על המכשיר הזה */
export default function FamilyCircle() {
  const c = store.use();
  const [name, setName] = useState("");
  const days = lastDays(7);
  const toggle = (i: number, k: string) => store.set((s) => ({ ...s, members: s.members.map((m, j) => (j !== i ? m : { ...m, days: m.days.includes(k) ? m.days.filter((x) => x !== k) : [...m.days, k].slice(-400) })) }));
  const week = (m: Circle["members"][number]) => days.filter((d) => m.days.includes(dayKey(d))).length;
  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="family-h" data-family>
      <h2 id="family-h" className="font-serif text-2xl font-bold">מעגל לימוד</h2>
      <p className="mt-1 text-sm text-muted">לוח לבני הבית או לקבוצה: כל אחד מסמן את היום שבו למד. נשמר במכשיר הזה.</p>
      <label className="mt-3 block text-sm">מה לומדים יחד<input value={c.title} onChange={(e) => store.set((s) => ({ ...s, title: e.target.value.slice(0, 80) }))} placeholder="למשל: שתי הלכות אחרי הקידוש" className="mt-1 w-full rounded-md border border-line bg-bg px-3 py-2 text-base" /></label>
      {c.members.length > 0 && (
        <div className="scrollbar-thin mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="לוח המעגל">
          <table className="w-full min-w-[30rem] text-center text-sm">
            <thead><tr><th scope="col" className="text-start">שם</th>{days.map((d) => <th key={dayKey(d)} scope="col" className="px-1 font-normal text-muted">{d.toLocaleDateString("he-IL", { weekday: "narrow" })}<br />{d.getDate()}</th>)}<th scope="col">השבוע</th><th><span className="sr-only">הסרה</span></th></tr></thead>
            <tbody>
              {c.members.map((m, i) => (
                <tr key={i} className="border-t border-line">
                  <th scope="row" className="py-2 text-start font-semibold">{m.name}</th>
                  {days.map((d) => { const k = dayKey(d); return <td key={k}><input type="checkbox" checked={m.days.includes(k)} onChange={() => toggle(i, k)} aria-label={`${m.name}, ${d.toLocaleDateString("he-IL", { weekday: "long" })}`} className="h-6 w-6 accent-[var(--color-accent)]" /></td>; })}
                  <td className="font-semibold tabular-nums">{week(m)}/7</td>
                  <td><button type="button" aria-label={`הסרת ${m.name}`} onClick={async () => { if (await sure(`להסיר את ${m.name} מהמעגל?`)) store.set((s) => ({ ...s, members: s.members.filter((_, j) => j !== i) })); }} className="px-2 text-muted hover:text-ink">✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const n = name.trim(); if (!n || c.members.length >= 20) return; store.set((s) => ({ ...s, members: [...s.members, { name: n.slice(0, 30), days: [] }] })); setName(""); }}>
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label="שם משתתף" placeholder="שם" className="min-w-0 flex-1 rounded-md border border-line bg-bg px-3 py-2" />
        <button type="submit" disabled={!name.trim()} className="press rounded-md bg-accent px-4 py-2 font-semibold text-bg disabled:opacity-40">הוספה</button>
        {c.members.length > 0 && <button type="button" className="press rounded-md border border-line px-4 py-2 text-sm" onClick={() => copyText([`מעגל הלימוד${c.title ? `: ${c.title}` : ""}`, ...c.members.map((m) => `${m.name}: ${week(m)} ימים השבוע`)].join("\n"), "הסיכום הועתק")}>העתקת סיכום השבוע</button>}
      </form>
    </section>
  );
}
