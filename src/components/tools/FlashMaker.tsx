"use client";

import { useState } from "react";
import PrintButton from "@/components/school/PrintButton";
import { createLocalStore } from "@/lib/local-store";

interface Set { id: string; t: string; c: { a: string; b: string; ok?: boolean }[] }
const S = (x: unknown): x is string => typeof x === "string";
const store = createLocalStore<Set[]>("sefer:flash-sets", [], (r) => (Array.isArray(r) ? (r as Set[]).filter((x) => x && S(x.id) && S(x.t) && Array.isArray(x.c) && x.c.every((c) => c && S(c.a) && S(c.b))).slice(0, 40) : []));
/** שורה עם מפריד: שאלה ותשובה. משפט רגיל: המילה הארוכה מוסתרת */
export const toCards = (s: string) => s.split(/\n|(?<=[.!?׃:])\s+(?=\S)/).map((x) => x.trim()).filter(Boolean).flatMap((x) => {
  const m = x.match(/^(.{1,200}?)(?:\t| [-–—=] )(.+)$/);
  if (m) return [{ a: m[1].trim(), b: m[2].trim().slice(0, 400) }];
  const w = x.split(/\s+/), bare = (y: string) => y.replace(/[^א-תa-zA-Z]/g, "");
  if (w.length < 4) return [];
  const i = w.reduce((k, y, j) => (bare(y).length > bare(w[k]).length ? j : k), 0);
  return [{ a: w.map((y, j) => (j === i ? "_____" : y)).join(" ").slice(0, 400), b: w[i].replace(/[.,:;!?׃]+$/, "") }];
}).slice(0, 100);
export default function FlashMaker() {
  const sets = store.use(), [t, setT] = useState(""), [x, setX] = useState(""), [id, setId] = useState(""), [i, setI] = useState(0), [open, setOpen] = useState(false), [sure, setSure] = useState(""), [msg, setMsg] = useState(""), cards = toCards(x), cur = sets.find((s) => s.id === id);
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent", P = "press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg disabled:opacity-60";
  if (cur) {
    const todo = cur.c.map((c, k) => ({ ...c, k })).filter((c) => !c.ok), c = todo[i % Math.max(1, todo.length)];
    const mark = (ok: boolean) => { if (ok) store.set((l) => l.map((s) => (s.id === id ? { ...s, c: s.c.map((y, k) => (k === c.k ? { ...y, ok: true } : y)) } : s))); else setI((n) => n + 1); setOpen(false); };
    return <div className="mt-8" data-flash="play"><div className="no-print"><button type="button" className={B} onClick={() => setId("")}>לכל החפיסות</button><h2 className="mt-6 font-serif text-4xl font-bold">{cur.t}</h2><p className="text-lg text-muted">{todo.length ? `${todo.length === 1 ? "נשארה אחת" : `נשארו ${todo.length}`} מתוך ${cur.c.length}` : "כל הכרטיסיות נלמדו"}</p>
      {c ? <div aria-live="polite"><div className="dk-stage"><div className="dk-card" key={`${c.k}${open}`}><p>{open ? c.b : c.a}</p></div></div><div className="mt-6 flex flex-wrap justify-center gap-3">{open ? <><button type="button" className={P} onClick={() => mark(true)}>ידעתי</button><button type="button" className={B} onClick={() => mark(false)}>עוד פעם</button></> : <button type="button" className={P} onClick={() => setOpen(true)}>לתשובה</button>}</div></div>
        : <button type="button" className={`${P} mt-6`} onClick={() => { store.set((l) => l.map((s) => (s.id === id ? { ...s, c: s.c.map(({ a, b }) => ({ a, b })) } : s))); setI(0); }}>חזרה מההתחלה</button>}<div className="mt-10"><PrintButton label="הדפסה לגזירה" /></div></div>
      <ul className="dk-all hidden print:grid">{cur.c.map((y, k) => <li key={k}><b>{y.a}</b><p>{y.b}</p></li>)}</ul></div>;
  }
  return (
    <div className="mt-8" data-flash="make">
      <form onSubmit={(e) => { e.preventDefault(); if (!cards.length) return; const n = { id: crypto.randomUUID(), t: t.trim() || cards[0].a.slice(0, 30), c: cards }; store.set((l) => [n, ...l].slice(0, 40)); setT(""); setX(""); setI(0); setOpen(false); setId(n.id); }}>
        <label className="block text-lg">שם החפיסה<input value={t} maxLength={60} onChange={(e) => setT(e.target.value)} className="mt-1 block min-h-12 w-full max-w-md rounded-lg border border-line bg-surface px-3" /></label>
        <label className="mt-5 block text-lg">הטקסט<span className="block text-base text-muted">שורה עם מקף באמצע, כמו ״תנא - חכם מתקופת המשנה״, נעשית שאלה ותשובה. במשפט רגיל תוסתר מילה אחת.</span><textarea rows={8} maxLength={20000} value={x} onChange={(e) => setX(e.target.value)} className="mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xl leading-relaxed" /></label>
        <p role="status" className="mt-2 min-h-7 text-lg text-muted">{x.trim() ? (cards.length ? (cards.length === 1 ? "כרטיסייה אחת" : `${cards.length} כרטיסיות`) : "צריך לפחות משפט אחד של ארבע מילים.") : msg}</p>
        <button className={`${P} mt-2`} disabled={!cards.length}>יצירת כרטיסיות</button></form>
      {sets.length > 0 && <><h2 className="mt-12 font-serif text-3xl font-bold">החפיסות שלי</h2><ul className="mt-2 divide-y divide-line">{sets.map((s) => <li key={s.id} className="flex flex-wrap items-center gap-3 py-3"><button type="button" className="press min-h-12 grow text-start font-serif text-2xl font-bold hover:text-accent" onClick={() => { setId(s.id); setI(0); setOpen(false); }}>{s.t} <span className="font-sans text-base font-normal text-muted">{s.c.filter((c) => c.ok).length} מתוך {s.c.length}</span></button>{sure === s.id ? <><button type="button" className={B} onClick={() => { store.set((l) => l.filter((y) => y.id !== s.id)); setSure(""); setMsg("החפיסה נמחקה"); }}>כן, למחוק</button><button type="button" className={B} onClick={() => setSure("")}>ביטול</button></> : <button type="button" className={B} aria-label={`מחיקה: ${s.t}`} onClick={() => setSure(s.id)}>מחיקה</button>}</li>)}</ul></>}
    </div>
  );
}
