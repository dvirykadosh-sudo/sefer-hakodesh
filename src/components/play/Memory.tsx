"use client";

import { useState } from "react";
import { ITEM_ART } from "@/data/item-art";

const ALL = [...new Map(Object.entries(ITEM_ART).map(([n, f]) => [f, n])).entries()];
interface Card { f: string; n: string; id: number }
const rnd = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const mix = <T,>(a: T[]) => { const l = [...a]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** משחק זיכרון מתמונות החגים והמאכלים */
export default function Memory() {
  const [cards, setCards] = useState<Card[]>([]), [open, setOpen] = useState<number[]>([]), [won, setWon] = useState<string[]>([]), [moves, setMoves] = useState(0), [say, setSay] = useState("");
  const start = (n: number) => { setCards(mix(mix(ALL).slice(0, n).flatMap(([f, name]) => [{ f, n: name, id: 0 }, { f, n: name, id: 1 }]))); setOpen([]); setWon([]); setMoves(0); setSay(""); };
  const flip = (i: number) => {
    if (open.includes(i) || won.includes(cards[i].f)) return;
    // שני קלפים שונים נשארים גלויים עד ללחיצה הבאה, כדי שלא יהיה לחץ זמן
    const now = open.length === 2 ? [i] : [...open, i];
    setOpen(now); setSay(cards[i].n);
    if (now.length === 2) { setMoves(moves + 1); if (cards[now[0]].f === cards[i].f) { const w = [...won, cards[i].f]; setWon(w); setOpen([]); setSay(w.length * 2 === cards.length ? `כל הכבוד! מצאתם את כל הזוגות ב-${moves + 1} מהלכים.` : `זוג: ${cards[i].n}`); } }
  };
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent";
  return (
    <section aria-labelledby="mem-h" data-memory><h2 id="mem-h" className="font-serif text-4xl font-bold">משחק זיכרון</h2><p className="mt-2 text-lg text-muted">מוצאים זוגות של סימני החגים, שבעת המינים ומאכלים.</p>
      <div className="mt-4 flex flex-wrap gap-3">{[[6, "קל"], [8, "בינוני"], [12, "קשה"]].map(([n, t]) => <button key={n} type="button" className={B} onClick={() => start(n as number)}>{t}, {n} זוגות</button>)}</div>
      <p role="status" className="mt-4 min-h-8 font-serif text-2xl font-bold">{say}</p>
      {cards.length > 0 && <div className="mem-g mt-3">{cards.map((c, i) => { const up = open.includes(i) || won.includes(c.f); return (
        <button key={`${c.f}${c.id}`} type="button" onClick={() => flip(i)} className="mem-c" data-up={up || undefined} data-won={won.includes(c.f) || undefined} aria-label={up ? c.n : `קלף ${i + 1}, סגור`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="mem-in"><span className="mem-b" aria-hidden /><span className="mem-f">{up && <img src={`/items/${c.f}.webp`} alt="" width={200} height={200} />}<span>{up ? c.n : ""}</span></span></span></button>); })}</div>}
    </section>
  );
}
