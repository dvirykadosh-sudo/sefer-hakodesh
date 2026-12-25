"use client";

import { useState } from "react";
/** קיר של 49 חלונות: כל לילה שספרו נדלק חלון. לחיצה מראה את הספירה והמידה */
export default function OmerWall({ days, now }: { days: { c: string; m: string; d: string }[]; now: number | null }) {
  const [i, setI] = useState((now ?? 1) - 1), d = days[i];
  return (
    <section className="mt-12" aria-labelledby="o-w" data-omer-wall={now ?? 0}>
      <h2 id="o-w" className="font-serif text-3xl font-bold">ארבעים ותשעה חלונות</h2>
      <p className="mt-2 text-lg text-muted">{now ? "בכל לילה נדלק עוד חלון. לוחצים על חלון כדי לראות מה סופרים בו." : "בימי הספירה נדלק חלון בכל לילה. אפשר כבר עכשיו להציץ בכל אחד."}</p>
      <div className="omer-wall mt-5">{days.map((_, n) => <button key={n} type="button" aria-label={`יום ${n + 1}`} aria-pressed={i === n} data-lit={(now !== null && n < now) || undefined} onClick={() => setI(n)}><span>{n + 1}</span></button>)}</div>
      <p role="status" className="mt-5 text-lg"><b className="block font-serif text-2xl">{d.c}</b><span className="text-muted">{d.m}</span></p>
    </section>
  );
}
