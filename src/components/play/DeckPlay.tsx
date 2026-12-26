"use client";

import { useState } from "react";
import PrintButton from "@/components/school/PrintButton";
import type { Deck } from "@/data/decks";
import { shuffle } from "@/lib/puzzles";

export default function DeckPlay({ deck }: { deck: Deck }) {
  const [pile, setPile] = useState<number[]>([]), [now, setNow] = useState<number | null>(null), c = now === null ? null : deck.cards[now];
  const draw = () => { const l = pile.length ? pile : shuffle(deck.cards.map((_, i) => i).filter((i) => i !== now), Math.random); setNow(l[0]); setPile(l.slice(1)); };
  return (
    <div className="mt-8" data-deck={deck.id}>
      <div className="no-print"><div className="dk-stage" aria-live="polite">{c ? <div key={now} className="dk-card"><b>{c.h}</b><p>{c.x}</p></div> : <div className="dk-card dk-back" aria-hidden />}</div>
        <div className="mt-6 flex flex-wrap justify-center gap-3"><button type="button" onClick={draw} className="press min-h-14 rounded-lg bg-accent px-8 text-xl font-bold text-bg">{c ? "קלף נוסף" : "שליפת קלף"}</button><PrintButton label="הדפסה לגזירה" /></div>
        <h2 className="mt-14 font-serif text-3xl font-bold">כל הקלפים</h2></div>
      <ul className="dk-all">{deck.cards.map((x) => <li key={x.x}><b>{x.h}</b><p>{x.x}</p></li>)}</ul>
    </div>
  );
}
