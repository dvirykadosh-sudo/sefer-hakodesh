"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { rng, shuffle } from "@/lib/puzzles";
import { todayIso } from "@/lib/halacha-days";
import { useClientValue } from "@/lib/local-store";

interface S { p: string; r: string; m: string }
const today = () => todayIso();
export default function LashonQuiz({ list }: { list: S[] }) {
  const day = useClientValue(today, ""), [a, setA] = useState<number[]>([]);
  const qs = useMemo(() => { const r = rng(`lashon${day}`), l = shuffle(list, r); return l.slice(0, 5).map((s) => ({ s, o: shuffle([s, ...shuffle(l.filter((x) => x.m !== s.m), r).slice(0, 3)], r) })); }, [day, list]);
  if (!day) return null;
  const right = qs.filter((q, i) => q.o[a[i]]?.p === q.s.p).length;
  return (
    <ol className="mt-10 space-y-12" data-lashon-quiz>{qs.map(({ s, o }, i) => { const d = a[i] !== undefined; return <li key={s.p}><h2 className="font-serif text-4xl font-bold leading-snug">{s.p}</h2>
      <div className="mt-4 grid gap-2">{o.map((x, k) => { const good = x.p === s.p; return <button key={x.p} type="button" disabled={d} onClick={() => setA((l) => Object.assign([...l], { [i]: k }))} className={`press min-h-12 rounded-lg border px-4 py-2 text-start text-lg ${d && good ? "border-gold bg-gold/15 font-bold" : d && k === a[i] ? "border-line line-through" : "border-line bg-surface hover:border-accent"}`}>{x.m}{d && good && <span className="sr-only"> (התשובה הנכונה)</span>}</button>; })}</div>
      <p role="status" className="mt-2 min-h-8 text-lg">{d && <>{o[a[i]].p === s.p ? "נכון." : "לא הפעם."} <Link href={`/study/${s.r}`} className="text-accent underline underline-offset-4">לפסוק עצמו</Link></>}</p></li>; })}
      {qs.every((_, i) => a[i] !== undefined) && <li role="status" className="list-none border-t border-line pt-6 font-serif text-4xl font-bold">{right} מתוך 5. חמישה ביטויים חדשים מחר.</li>}
    </ol>
  );
}
