"use client";

import { useState } from "react";
import { shuffle } from "@/lib/puzzles";
export interface Q { q: string; a: string; g: string }
/** תיבת שאלות לשולחן: קלף אחר קלף, עם התשובה מאחור */
export default function QuestionBox({ all, groups, start }: { all: Q[]; groups: string[]; start: string }) {
  const [g, setG] = useState(start), [deck, setDeck] = useState<Q[]>([]), [i, setI] = useState(0), [open, setOpen] = useState(false);
  const deal = (v = g) => { setG(v); setDeck(shuffle(v ? all.filter((x) => x.g === v) : all, Math.random)); setI(0); setOpen(false); };
  const c = deck[i], B = "press min-h-12 rounded-lg border border-line bg-surface px-6 text-lg font-semibold hover:border-accent";
  return (
    <div className="mt-8" data-qbox={deck.length}>
      <div className="no-print flex flex-wrap items-end gap-4"><label className="text-lg">מה שואלים היום?<select value={g} onChange={(e) => deal(e.target.value)} className="mt-1 block min-h-12 rounded-lg border border-line bg-surface px-3"><option value="">הכול, {all.length} שאלות</option>{groups.map((x) => <option key={x}>{x}</option>)}</select></label>{!c && i === 0 && <button type="button" className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-semibold text-bg" onClick={() => deal()}>פותחים את התיבה</button>}</div>
      {c ? <><button type="button" className="qcard no-print mt-6" data-open={open || undefined} onClick={() => setOpen(!open)} aria-expanded={open}><small>{c.g}</small><b>{c.q}</b><span aria-live="polite">{open ? c.a : "לוחצים כדי לראות את התשובה"}</span></button>
        <div className="no-print mt-4 flex flex-wrap items-center gap-3"><button type="button" className={B} disabled={!i} onClick={() => { setI(i - 1); setOpen(false); }}>הקודמת</button><button type="button" className={B} onClick={() => { setI(i + 1); setOpen(false); }}>השאלה הבאה</button><span className="text-muted">{i + 1} מתוך {deck.length}</span></div></>
        : i > 0 && <p className="mt-6 font-serif text-3xl font-bold">סיימתם את התיבה! <button type="button" className={`${B} ms-3`} onClick={() => deal()}>מערבבים מחדש</button></p>}
      <ul className="qprint">{(g ? all.filter((x) => x.g === g) : all).map((x) => <li key={x.g + x.q}><small>{x.g}</small><b>{x.q}</b><span>{x.a}</span></li>)}</ul>
    </div>
  );
}
