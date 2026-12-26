"use client";

import { useEffect, useState } from "react";
import { settingsStore } from "@/lib/reader";
import { choices, type Choice } from "@/lib/quiz-build";

/** חידון קצר עם ארבע תשובות. נפתח בלחיצה, והשאלות מתחלפות בכל פעם */
export default function PickQuiz({ title, ask, pairs, count = 8, minutes: limit = 0 }: { title: string; ask: string; pairs: { q: string; a: string }[]; count?: number; minutes?: number }) {
  const minutes = settingsStore.use().noLimit ? 0 : limit;
  const [qs, setQs] = useState<Choice[]>([]), [i, setI] = useState(0), [got, setGot] = useState<string | null>(null), [ok, setOk] = useState(0), [left, setLeft] = useState(0);
  const run = minutes > 0 && qs.length > 0 && i < qs.length;
  useEffect(() => {
    if (!run) return;
    const end = Date.now() + minutes * 60_000, t = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(s); if (!s) setI(count); }, 1000);
    return () => clearInterval(t);
  }, [run, minutes, count]);
  const start = () => { setQs(choices(pairs, count, String(Math.random()))); setI(0); setGot(null); setOk(0); setLeft(minutes * 60); };
  const btn = "press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent", c = qs[i];
  return (
    <section className="no-print mt-14 border-t border-line pt-8" data-pick-quiz>
      <h2 className="font-serif text-3xl font-bold">{title}</h2>
      {!qs.length && limit > 0 && <label className="mt-3 flex min-h-11 items-center gap-3 text-lg"><input type="checkbox" className="h-5 w-5" checked={!minutes} onChange={(e) => settingsStore.set((s) => ({ ...s, noLimit: e.target.checked }))} /> בלי הגבלת זמן</label>}
      {!qs.length && <button type="button" className={`${btn} mt-4`} onClick={start}>התחלה</button>}
      {c && <div className="mt-4"><p className="text-muted">שאלה {i + 1} מתוך {qs.length}. {ask}</p>{minutes > 0 && <p className="mt-1 text-lg" data-left>נשאר זמן: {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>}<p className="mt-2 text-xl leading-relaxed">{c.q}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">{c.o.map((o) => <li key={o}><button type="button" disabled={got !== null} onClick={() => { setGot(o); if (o === c.a) setOk(ok + 1); }} className={`press min-h-14 w-full rounded-lg border px-4 py-3 text-start text-lg ${got !== null && o === c.a ? "border-accent bg-accent-soft font-bold" : got === o ? "border-line line-through" : "border-line hover:border-accent"}`}>{o}</button></li>)}</ul>
        <div role="status" className="mt-4 min-h-8 text-lg">{got !== null && (got === c.a ? "נכון." : `התשובה: ${c.a}`)}</div>{got !== null && <button type="button" className={btn} onClick={() => { setI(i + 1); setGot(null); }}>{i + 1 < qs.length ? "לשאלה הבאה" : "לסיכום"}</button>}</div>}
      {qs.length > 0 && !c && <div className="mt-4"><p role="status" className="text-xl">עניתם נכון על {ok} מתוך {qs.length}.</p><button type="button" className={`${btn} mt-4`} onClick={start}>חידון נוסף</button></div>}
    </section>
  );
}
