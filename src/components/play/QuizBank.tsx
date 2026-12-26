"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { createLocalStore } from "@/lib/local-store";

export interface BankItem { c: number; v: number; q: string; a: string; l: 1 | 2 | 3; href: string; he: string }
const known = createLocalStore<string[]>("sefer:bank", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string").slice(-5000) : []));
/** שאלה אחת בכל פעם: חושבים, פותחים, ומסמנים אם ידעתם. מה שלא ידעתם חוזר */
export default function QuizBank({ list, name }: { list: BankItem[]; name: string }) {
  const k = known.use(), [lv, setLv] = useState(0), [i, setI] = useState(0), [open, setOpen] = useState(false), [print, setPrint] = useState(false);
  const cards = useMemo(() => list.filter((x) => !lv || x.l === lv), [list, lv]), x = cards[i % Math.max(1, cards.length)], ok = cards.filter((c) => k.includes(c.href)).length;
  const next = (yes: boolean) => { known.set((l) => (yes ? [...new Set([...l, x.href])] : l.filter((h) => h !== x.href))); setOpen(false); setI((n) => { for (let s = 1; s <= cards.length; s++) { const c = cards[(n + s) % cards.length]; if (!known.get().includes(c.href)) return (n + s) % cards.length; } return (n + 1) % cards.length; }); };
  const B = "press min-h-12 rounded-lg border border-line px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:font-bold";
  return (
    <div className="mt-8" data-quiz-bank={cards.length}>
      <div className="no-print flex flex-wrap gap-2" role="group" aria-label="רמה">{["הכול", "קל", "בינוני", "קשה"].map((t, n) => <button key={t} type="button" className={B} aria-pressed={lv === n} onClick={() => { setLv(n); setI(0); setOpen(false); }}>{t}</button>)}</div>
      {x ? <section className="no-print mt-6" aria-live="polite"><div className="qcard" style={{ minHeight: "18rem" }}><p className="font-serif text-3xl font-bold leading-snug">{x.q}</p>{open && <div><p className="font-serif text-4xl font-bold">{x.a}</p><p className="mt-2 text-lg"><Link href={x.href} className="inline-flex min-h-11 items-center underline underline-offset-4">{x.he}</Link></p></div>}</div>
        <div className="mt-4 flex flex-wrap justify-center gap-3">{open ? <><button type="button" className={B} onClick={() => next(true)}>ידעתי</button><button type="button" className={B} onClick={() => next(false)}>עוד לא</button></> : <button type="button" className="press min-h-14 rounded-xl bg-accent px-9 text-xl font-bold text-bg" onClick={() => setOpen(true)}>התשובה</button>}</div>
        <p className="mt-4 text-center text-muted">ידעתם {ok} מתוך {cards.length}</p></section> : <p className="mt-6 text-lg">אין שאלות ברמה הזאת.</p>}
      <div className="no-print mt-8 flex flex-wrap justify-center gap-3"><button type="button" className={B} aria-expanded={print} onClick={() => setPrint((p) => !p)}>{print ? "הסתרת הרשימה" : "כל השאלות ברשימה"}</button>{print && <button type="button" className={B} onClick={() => window.print()}>הדפסת מבחן</button>}</div>
      {print && <><h2 className="mt-8 font-serif text-3xl font-bold">שאלות על {name}</h2><ol className="mt-3 list-decimal space-y-4 ps-8 text-lg">{cards.map((c) => <li key={c.href + c.q}>{c.q}</li>)}</ol><h2 className="mt-10 break-before-page font-serif text-3xl font-bold">תשובות</h2><ol className="mt-3 list-decimal space-y-2 ps-8 text-lg">{cards.map((c) => <li key={c.href + c.q}>{c.a} <span className="text-muted">({c.he})</span></li>)}</ol></>}
    </div>
  );
}
