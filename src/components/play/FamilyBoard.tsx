"use client";
import { useMemo, useState } from "react";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { kidsStore } from "@/lib/kids-store";
import { todayIso } from "@/lib/progress-date";
interface Goal { t: string; n: number; who: { name: string; n: number }[] }
const store = createLocalStore<Goal>("sefer:family-goal", { t: "", n: 30, who: [] }, (r) => { const x = (r ?? {}) as Partial<Goal>; return { t: typeof x.t === "string" ? x.t.slice(0, 60) : "", n: Math.min(1000, Math.max(1, Number(x.n) || 30)), who: Array.isArray(x.who) ? x.who.filter((w) => w && typeof w.name === "string").slice(0, 12).map((w) => ({ name: w.name.slice(0, 20), n: Math.max(0, Number(w.n) || 0) })) : [] }; });
const box = "mt-1 min-h-12 w-full rounded-lg border border-line bg-bg px-3 text-lg";
/** יעד אחד לכל הבית: כל אחד מוסיף את מה שלמד */
export function FamilyGoal() {
  const g = store.use(), [name, setName] = useState(""), sum = g.who.reduce((a, w) => a + w.n, 0), pct = Math.min(100, Math.round((sum / g.n) * 100));
  const bump = (i: number, d: number) => store.set((x) => ({ ...x, who: x.who.map((w, k) => (k === i ? { ...w, n: Math.max(0, w.n + d) } : w)) }));
  return <section className="mt-10" data-goal><h2 className="font-serif text-3xl font-bold">היעד שלנו</h2><div className="mt-3 grid gap-4 sm:grid-cols-[1fr_10rem]"><label className="text-lg">מה לומדים יחד<input className={box} value={g.t} maxLength={60} placeholder="למשל: שלושים משניות" onChange={(e) => store.set((x) => ({ ...x, t: e.target.value }))} /></label><label className="text-lg">כמה<input type="number" min={1} max={1000} className={box} value={g.n} onChange={(e) => store.set((x) => ({ ...x, n: Math.min(1000, Math.max(1, +e.target.value || 1)) }))} /></label></div>
    <div className="mt-5 h-5 overflow-hidden rounded-full border border-line" role="progressbar" aria-label="ההתקדמות של המשפחה" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-gold" style={{ width: `${pct}%` }} /></div><p role="status" className="mt-2 text-xl">{sum >= g.n ? "הגעתם ליעד. מזל טוב!" : `${sum} מתוך ${g.n}`}</p>
    <ul className="mt-3">{g.who.map((w, i) => <li key={i} className="flex flex-wrap items-center gap-3 border-b border-line py-3 text-xl"><b className="min-w-28">{w.name}</b><button type="button" className="btn btn-2" aria-label={`הפחתה ל${w.name}`} onClick={() => bump(i, -1)}>−</button><span className="min-w-8 text-center">{w.n}</span><button type="button" className="btn btn-1" aria-label={`הוספה ל${w.name}`} onClick={() => bump(i, 1)}>+</button><button type="button" className="btn btn-3" onClick={() => store.set((x) => ({ ...x, who: x.who.filter((_, k) => k !== i) }))}>הסרה</button></li>)}</ul>
    <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); const n = name.trim(); if (!n) return; store.set((x) => ({ ...x, who: [...x.who, { name: n, n: 0 }].slice(0, 12) })); setName(""); }}><label className="text-lg">מצטרף חדש<input className={box} value={name} maxLength={20} onChange={(e) => setName(e.target.value)} /></label><button className="btn btn-1">הוספה</button></form></section>;
}
/** דוח קצר להורה: מה נלמד השבוע במכשיר הזה */
export function ParentReport({ names }: { names: Record<string, string> }) {
  const k = kidsStore.use(), iso = useClientValue(() => todayIso(), ""), basket = useClientValue(() => { try { return JSON.parse(localStorage.getItem("sefer:kid-basket") ?? "{}") as Record<string, string[]>; } catch { return {}; } }, null as unknown as Record<string, string[]>);
  if (!iso) return null;
  const near = (d: string) => { const n = (Date.parse(iso) - Date.parse(d)) / 86_400_000; return n >= 0 && n < 7; }, days = k.days.filter(near).length, good = Object.entries(basket ?? {}).filter(([d, l]) => near(d) && Array.isArray(l)).reduce((n, [, l]) => n + l.length, 0), last = k.read.slice(-5).map((r) => names[r]).filter(Boolean);
  return <section className="mt-12" data-parent><h2 className="font-serif text-3xl font-bold">להורה: השבוע שלנו</h2><dl className="mt-3 grid gap-x-10 text-xl sm:grid-cols-3">{([["ימים עם סיפור", days], ["סיפורים שנקראו עד היום", k.read.length], ["מצוות בסל השבוע", good]] as const).map(([t, n]) => <div key={t} className="border-t border-line py-3"><dt className="text-muted">{t}</dt><dd className="font-serif text-4xl font-bold">{n}</dd></div>)}</dl><p className="mt-3 text-lg">{last.length ? `האחרונים: ${last.join(", ")}. בקשו מהילד לספר אחד מהם.` : "עוד לא נקראו סיפורים במכשיר הזה."}</p><p className="mt-1 text-muted">הדוח נבנה במכשיר, ולא נשלח לאיש.</p></section>;
}
type Q = { q: string; a: string };
const pick = <T,>(l: T[], n: number) => { const c = [...l]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c.slice(0, n); };
/** חידון: תור להורים ותור לילדים, חמש שאלות לכל צד */
export function VsQuiz({ kids, adults }: { kids: Q[]; adults: Q[] }) {
  const [round, setRound] = useState(0), [i, setI] = useState(0), [show, setShow] = useState(false), [pts, setPts] = useState([0, 0]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const qs = useMemo(() => { if (!round) return []; const a = pick(kids, 5), b = pick(adults, 5); return a.flatMap((x, n) => [{ ...x, s: 0 }, { ...b[n], s: 1 }]); }, [round]);
  const start = () => { setRound(round + 1); setI(0); setShow(false); setPts([0, 0]); }, q = qs[i], ans = (ok: boolean) => { if (ok) setPts((p) => p.map((n, k) => (k === q.s ? n + 1 : n))); setI(i + 1); setShow(false); };
  return <section className="mt-12" data-vs><h2 className="font-serif text-3xl font-bold">הורים מול ילדים</h2>{!round || !q ? <><p role="status" className="mt-2 text-xl">{!round ? "חמש שאלות לילדים מתוך סיפורי הפרשה, וחמש להורים: באיזה ספר זה כתוב?" : pts[0] === pts[1] ? `תיקו, ${pts[0]} לכל צד.` : `${pts[0] > pts[1] ? "הילדים" : "ההורים"} ניצחו, ${Math.max(...pts)} מול ${Math.min(...pts)}.`}</p><button type="button" className="btn btn-1 mt-4" onClick={start}>{round ? "עוד סיבוב" : "מתחילים"}</button></>
    : <div aria-live="polite"><p className="mt-2 text-lg text-gold">{q.s ? "תור ההורים" : "תור הילדים"}, שאלה {Math.floor(i / 2) + 1} מתוך 5. ילדים {pts[0]}, הורים {pts[1]}.</p><p className="mt-3 font-serif text-3xl font-bold">{q.q}</p>{show ? <><p className="mt-3 text-2xl">{q.a}</p><div className="mt-4 flex gap-3"><button type="button" className="btn btn-1" onClick={() => ans(true)}>צדקנו</button><button type="button" className="btn btn-2" onClick={() => ans(false)}>לא הפעם</button></div></> : <button type="button" className="btn btn-1 mt-4" onClick={() => setShow(true)}>לתשובה</button>}</div>}</section>;
}
