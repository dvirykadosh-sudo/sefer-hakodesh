"use client";

import { useState } from "react";
import { choices, type Choice } from "@/lib/quiz-build";
const TOP = 8;
/** סולם יעקב: כל תשובה נכונה עולה שלב. טעות לא מפילה, רק ממשיכים לשאלה הבאה */
export default function Ladder({ pairs }: { pairs: { q: string; a: string }[] }) {
  const [qs, setQs] = useState<Choice[]>([]), [i, setI] = useState(0), [up, setUp] = useState(0), [got, setGot] = useState<string | null>(null);
  const start = () => { setQs(choices(pairs, 30, String(Math.random()))); setI(0); setUp(0); setGot(null); }, c = qs[i], won = up >= TOP;
  return (
    <section aria-labelledby="ladder" data-ladder={up}>
      <h2 id="ladder" className="font-serif text-4xl font-bold">סולם יעקב</h2><p className="mt-2 text-lg text-muted">עונים נכון ועולים שלב. {TOP} שלבים עד השמיים.</p>
      <div className="mt-5 grid items-center gap-8 sm:grid-cols-[14rem_1fr]">
        <div className="ladder" aria-hidden>{Array.from({ length: TOP }, (_, n) => <i key={n} data-on={n < up || undefined} style={{ bottom: `${6 + n * 11}%` }} />)}<b style={{ bottom: `${4 + up * 11}%` }} /></div>
        <div>{won ? <><p role="status" className="font-serif text-4xl font-bold">הגעתם לראש הסולם!</p><button type="button" onClick={start} className="press mt-5 min-h-12 rounded-lg bg-accent px-6 text-lg font-semibold text-bg">מטפסים שוב</button></>
          : !c ? <button type="button" onClick={start} className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-semibold text-bg">{qs.length ? "מתחילים שוב" : "מתחילים לטפס"}</button>
          : <><p className="font-serif text-2xl font-bold">{c.q}</p><ul className="mt-4 grid gap-3 lg:grid-cols-2">{c.o.map((o) => <li key={o}><button type="button" disabled={got !== null} onClick={() => { setGot(o); if (o === c.a) setUp(up + 1); }} className={`press min-h-14 w-full rounded-lg border px-4 py-3 text-start text-lg ${got !== null && o === c.a ? "border-accent bg-accent-soft font-bold" : "border-line bg-surface"}`}>{o}</button></li>)}</ul>
            <p role="status" className="mt-4 min-h-8 text-lg">{got !== null && (got === c.a ? "נכון! עליתם שלב." : `התשובה: ${c.a}. ממשיכים מאותו שלב.`)}</p>{got !== null && <button type="button" onClick={() => { setI(i + 1); setGot(null); }} className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">לשאלה הבאה</button>}</>}</div>
      </div>
    </section>
  );
}
