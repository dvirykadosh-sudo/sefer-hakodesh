"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { myWordsStore } from "@/lib/my-words";
export interface OneCard { id: string; k: string; q: string; a: string; href?: string; he?: string }
interface Mark { b: number; d: number }
/** b = כמה פעמים ברצף ידעתי, d = היום שבו הקלף חוזר (מספר יום) */
const store = createLocalStore<Record<string, Mark>>("sefer:one-deck", {}, (r) => (r && typeof r === "object" && !Array.isArray(r) ? (r as Record<string, Mark>) : {}));
const GAP = [0, 1, 3, 7, 16, 35, 80], today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
const KINDS = ["פסוק", "הלכה", "פתגם", "מילה", "המילים שלי"];
export default function OneDeck({ cards }: { cards: OneCard[] }) {
  const marks = store.use(), mine = myWordsStore.use(), [on, setOn] = useState<string[]>(KINDS), [line, setLine] = useState<OneCard[] | null>(null), [open, setOpen] = useState(false), [n, setN] = useState(0);
  const all = [...cards, ...mine.map((w): OneCard => ({ id: `my:${w.w}`, k: "המילים שלי", q: w.w, a: w.m || "אין פירוש שמור", href: w.r ? `/study/${w.r}` : undefined, he: "למקום שבו פגשתם אותה" }))].filter((c) => on.includes(c.k));
  const [day, setDay] = useState(0); useEffect(() => setDay(today()), []);
  const due = all.filter((c) => marks[c.id] && marks[c.id].d <= day), known = Object.values(marks).filter((m) => m.b > 2).length;
  const start = () => { const mix = (l: OneCard[]) => l.map((c) => [Math.random(), c] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]); const fresh = KINDS.flatMap((k) => mix(all.filter((c) => c.k === k && !marks[c.id])).slice(0, 2)); setLine([...mix(due).slice(0, 15), ...mix(fresh)].slice(0, 20)); setN(0); setOpen(false); };
  const say = (ok: boolean) => { const c = line![n], b = ok ? Math.min((marks[c.id]?.b ?? 0) + 1, GAP.length - 1) : 0; store.set((m) => ({ ...m, [c.id]: { b, d: today() + GAP[b] } })); if (!ok) setLine((l) => [...l!, c]); setN(n + 1); setOpen(false); };
  const c = line?.[n];
  return <div className="mt-8" data-one-deck>
    {!c && <><fieldset><legend className="text-lg font-semibold">מה בחפיסה</legend><div className="mt-2 flex flex-wrap gap-x-6">{KINDS.map((k) => <label key={k} className="flex min-h-11 cursor-pointer items-center gap-2 text-lg"><input type="checkbox" className="h-5 w-5" checked={on.includes(k)} onChange={() => setOn((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]))} />{k}</label>)}</div></fieldset>
      {line && <p role="status" className="mt-6 font-serif text-3xl font-bold">סיימתם את הסבב של היום.</p>}
      <p className="mt-5 text-lg text-muted">{all.length} קלפים. {due.length ? `${due.length} מחכים היום לחזרה.` : "אין היום קלפים שמחכים לחזרה."} {known > 0 && `${known} כבר יושבים טוב בזיכרון.`}</p>
      <button type="button" className="btn btn-1 mt-5" disabled={!all.length} onClick={start}>{line ? "סבב נוסף" : "מתחילים"}</button></>}
    {c && <section aria-live="polite"><p className="text-muted">{c.k}, קלף {n + 1} מתוך {line!.length}</p><div className="mt-3 rounded-2xl border border-line bg-surface p-7 sm:p-10" data-card><p className="font-serif text-3xl leading-relaxed sm:text-4xl">{c.q}</p>{open && <div className="mt-6 border-t border-line pt-5"><p className="text-2xl leading-relaxed">{c.a}</p>{c.href && <Link href={c.href} className="mt-3 inline-flex min-h-11 items-center text-accent underline underline-offset-4">{c.he ?? "למקור"}</Link>}</div>}</div>
      <div className="mt-5 flex flex-wrap gap-3">{open ? <><button type="button" className="btn btn-1" onClick={() => say(true)}>ידעתי</button><button type="button" className="btn btn-2" onClick={() => say(false)}>עוד לא</button></> : <button type="button" className="btn btn-1" onClick={() => setOpen(true)}>להפוך</button>}<button type="button" className="btn btn-3" onClick={() => setLine(null)}>לסיים</button></div></section>}
  </div>;
}
