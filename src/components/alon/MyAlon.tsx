"use client";

import { useState } from "react";
import PrintButton from "@/components/school/PrintButton";
import { createLocalStore } from "@/lib/local-store";

interface Item { t: string; ps: { h: boolean; x: string }[] }
/** התבנית נשמרת לשבוע הבא: שם, זמנים, הודעות והקדשה. בחירת המאמרים היא לכל פרשה */
const store = createLocalStore<{ name: string; times: string; news: string; ded: string }>("sefer:my-alon", { name: "", times: "", news: "", ded: "" });

export default function MyAlon({ title, items }: { title: string; items: Item[] }) {
  const s = store.use(), [pick, setPick] = useState<number[]>([0]);
  const box = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3 py-2", btn = "press min-h-11 rounded-lg border border-line px-4 disabled:opacity-60";
  const move = (i: number, by: number) => setPick((l) => { const n = [...l]; [n[i], n[i + by]] = [n[i + by], n[i]]; return n; });
  const lines = (x: string) => x.split("\n").map((l) => l.trim()).filter(Boolean);
  return (
    <>
      <div className="no-print mt-8 grid gap-4 sm:grid-cols-2">
        <label>שם העלון או הקהילה<input className={box} maxLength={60} value={s.name} onChange={(e) => store.set({ ...s, name: e.target.value })} data-my-name /></label>
        <label>הקדשה<input className={box} maxLength={120} value={s.ded} onChange={(e) => store.set({ ...s, ded: e.target.value })} /></label>
        <label>זמני תפילות, שורה לכל תפילה<textarea rows={4} className={box} maxLength={800} value={s.times} onChange={(e) => store.set({ ...s, times: e.target.value })} /></label>
        <label>הודעות, שורה לכל הודעה<textarea rows={4} className={box} maxLength={1500} value={s.news} onChange={(e) => store.set({ ...s, news: e.target.value })} /></label>
      </div>
      <fieldset className="no-print mt-8"><legend className="font-serif text-2xl font-bold">מה נכנס לעלון</legend><ul className="mt-2 sm:columns-2">{items.map((it, i) => <li key={i} className="break-inside-avoid"><label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" className="h-5 w-5 shrink-0" checked={pick.includes(i)} onChange={() => setPick((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]))} />{it.t}</label></li>)}</ul></fieldset>
      {pick.length > 1 && <div className="no-print mt-6"><h2 className="font-serif text-2xl font-bold">סדר המדורים</h2><ol className="mt-2">{pick.map((n, i) => <li key={n} className="flex flex-wrap items-center gap-3 border-b border-line py-2"><span className="min-w-0 flex-1">{i + 1}. {items[n].t}</span><button type="button" className={btn} disabled={!i} onClick={() => move(i, -1)} aria-label={`להעלות: ${items[n].t}`}>למעלה</button><button type="button" className={btn} disabled={i === pick.length - 1} onClick={() => move(i, 1)} aria-label={`להוריד: ${items[n].t}`}>למטה</button></li>)}</ol></div>}
      <div className="no-print mt-6"><PrintButton label="הדפסת העלון" primary /></div>
      <article className="ws mt-8" data-my-alon aria-label="תצוגה מקדימה">
        <div className="border-b-2 border-current pb-3 text-center"><p className="font-serif text-4xl font-bold">{s.name || "העלון שלנו"}</p><p className="mt-1 text-xl">{title}</p>{s.ded && <p className="mt-1">{s.ded}</p>}</div>
        {(s.times || s.news) && <div className="mt-4 grid gap-6 sm:grid-cols-2 print:grid-cols-2">{s.times && <section><h2 className="font-serif text-xl font-bold">זמני התפילות</h2>{lines(s.times).map((l, i) => <p key={i}>{l}</p>)}</section>}{s.news && <section><h2 className="font-serif text-xl font-bold">הודעות</h2>{lines(s.news).map((l, i) => <p key={i}>{l}</p>)}</section>}</div>}
        {pick.map((n) => <section key={n} className="mt-6"><h2 className="font-serif text-2xl font-bold">{items[n].t}</h2>{items[n].ps.map((x, i) => x.h ? <h3 key={i} className="mt-3 font-bold">{x.x}</h3> : <p key={i} className="mt-2 leading-relaxed">{x.x}</p>)}</section>)}
        <p className="mt-8 text-center text-sm">ספר הקודש. יש בדף דברי תורה, נא לשמור על קדושתו.</p>
      </article>
    </>
  );
}
