"use client";

import { useState } from "react";
import { rng, shuffle } from "@/lib/puzzles";

/** לימוד פסוק בעל פה: בכל שלב נעלמות עוד מילים. נגיעה במילה חושפת אותה */
export default function ByHeart({ list }: { list: { he: string; ref: string; x: string }[] }) {
  const [at, setAt] = useState(0);
  const [step, setStep] = useState(0);
  const [peek, setPeek] = useState<Set<number>>(new Set());
  const v = list[at];
  const words = v.x.split(" ");
  const hidden = new Set(shuffle(words.map((_, i) => i), rng(v.ref)).slice(0, Math.round((words.length * step) / 4)));
  const go = (n: number) => { setStep(n); setPeek(new Set()); };
  return (
    <div data-byheart>
      <label className="block max-w-xs">פסוק מפרשת<select className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3" value={at} onChange={(e) => { setAt(Number(e.target.value)); go(0); }}>{list.map((x, i) => <option key={x.ref} value={i}>{x.he}</option>)}</select></label>
      <p className="text-source mt-6 text-center text-3xl leading-loose">
        {words.map((w, i) => hidden.has(i) && !peek.has(i) ? <span key={i}><button type="button" className="mx-1 inline-block min-h-11 min-w-16 rounded border-b-2 border-accent bg-surface align-middle text-base text-muted" aria-label="מילה מוסתרת, לחיצה תחשוף אותה" onClick={() => setPeek((s) => new Set(s).add(i))}>?</button> </span> : <span key={i}>{w} </span>)}
      </p>
      <p className="text-center text-muted">{v.ref}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" disabled={step === 0} onClick={() => go(step - 1)} className="press min-h-12 rounded-lg border border-line px-6 font-semibold disabled:opacity-60">להראות יותר</button>
        <button type="button" disabled={step === 4} onClick={() => go(step + 1)} className="press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg disabled:opacity-60" data-hide>להסתיר עוד מילים</button>
      </div>
      <p className="mt-3 text-center text-muted" role="status">{step === 0 ? "קראו את הפסוק שלוש פעמים, ואז הסתירו." : step === 4 ? "הכול מוסתר. אמרו את הפסוק בקול." : `שלב ${step} מתוך 4`}</p>
    </div>
  );
}
