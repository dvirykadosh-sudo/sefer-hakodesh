"use client";
import { useRef, useState } from "react";
export interface Step { k: string; l: string; x: string }
/** מהלך הסוגיה: תרשים של הצעדים, ואפשרות לעצור לפני כל צעד ולנסות לבד */
export default function SugyaWalk({ steps }: { steps: Step[] }) {
  const [n, setN] = useState(steps.length), box = useRef<HTMLOListElement>(null), all = n >= steps.length;
  const next = () => { const i = n; setN(i + 1); requestAnimationFrame(() => (box.current?.children[i] as HTMLElement | undefined)?.focus()); };
  return (
    <section className="mt-10" aria-labelledby="walk"><div className="flex flex-wrap items-center justify-between gap-3"><h2 id="walk" className="font-serif text-3xl font-bold">המהלך</h2>
      <button type="button" onClick={() => setN(all ? 1 : steps.length)} className="press no-print min-h-11 text-lg text-accent underline underline-offset-4">{all ? "לעבור צעד אחר צעד" : "להציג הכול"}</button></div>
      <ol ref={box} className="sg-flow mt-6" data-steps={steps.length}>{steps.map((s, i) => <li key={i} tabIndex={-1} data-k={s.k} hidden={i >= n}><span className="sg-l">{s.l}</span><p>{s.x}</p></li>)}</ol>
      {!all && <div className="no-print mt-6"><p className="text-lg text-muted">{steps[n].k === "ת" ? "מה הייתם עונים?" : steps[n].k === "ק" ? "מה אפשר לשאול כאן?" : steps[n].k === "ס" ? "מה לדעתכם יוצא מכל זה?" : "מה יבוא עכשיו?"}</p><button type="button" onClick={next} className="press mt-2 min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg" data-next>הצעד הבא</button></div>}
    </section>
  );
}
