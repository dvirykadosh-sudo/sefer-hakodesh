"use client";

import { useState } from "react";
import { choices, type Choice } from "@/lib/quiz-build";

/** חידון קצר עם ארבע תשובות. נפתח בלחיצה, והשאלות מתחלפות בכל פעם */
export default function PickQuiz({ title, ask, pairs, count = 8 }: { title: string; ask: string; pairs: { q: string; a: string }[]; count?: number }) {
  const [qs, setQs] = useState<Choice[]>([]), [i, setI] = useState(0), [got, setGot] = useState<string | null>(null), [ok, setOk] = useState(0);
  const start = () => { setQs(choices(pairs, count, String(Math.random()))); setI(0); setGot(null); setOk(0); };
  const btn = "press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent", c = qs[i];
  return (
    <section className="no-print mt-14 border-t border-line pt-8" data-pick-quiz>
      <h2 className="font-serif text-3xl font-bold">{title}</h2>
      {!qs.length && <button type="button" className={`${btn} mt-4`} onClick={start}>התחלה</button>}
      {c && <div className="mt-4"><p className="text-muted">שאלה {i + 1} מתוך {qs.length}. {ask}</p><p className="mt-2 text-xl leading-relaxed">{c.q}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">{c.o.map((o) => <li key={o}><button type="button" disabled={got !== null} onClick={() => { setGot(o); if (o === c.a) setOk(ok + 1); }} className={`press min-h-14 w-full rounded-lg border px-4 py-3 text-start text-lg ${got !== null && o === c.a ? "border-accent bg-accent-soft font-bold" : got === o ? "border-line line-through" : "border-line hover:border-accent"}`}>{o}</button></li>)}</ul>
        <div role="status" className="mt-4 min-h-8 text-lg">{got !== null && (got === c.a ? "נכון." : `התשובה: ${c.a}`)}</div>{got !== null && <button type="button" className={btn} onClick={() => { setI(i + 1); setGot(null); }}>{i + 1 < qs.length ? "לשאלה הבאה" : "לסיכום"}</button>}</div>}
      {qs.length > 0 && !c && <div className="mt-4"><p role="status" className="text-xl">עניתם נכון על {ok} מתוך {qs.length}.</p><button type="button" className={`${btn} mt-4`} onClick={start}>חידון נוסף</button></div>}
    </section>
  );
}
