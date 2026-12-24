"use client";

import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";

const LETTERS: [string, string][] = [["א", "אלף"], ["ב", "בית"], ["ג", "גימל"], ["ד", "דלת"], ["ה", "הא"], ["ו", "וו"], ["ז", "זין"], ["ח", "חית"], ["ט", "טית"], ["י", "יוד"], ["כ", "כף"], ["ל", "למד"], ["מ", "מם"], ["נ", "נון"], ["ס", "סמך"], ["ע", "עין"], ["פ", "פא"], ["צ", "צדי"], ["ק", "קוף"], ["ר", "ריש"], ["ש", "שין"], ["ת", "תו"], ["ך", "כף סופית"], ["ם", "מם סופית"], ["ן", "נון סופית"], ["ף", "פא סופית"], ["ץ", "צדי סופית"]];
const VOWELS: [string, string, string][] = [["\u05B8", "קמץ", "אָ"], ["\u05B7", "פתח", "אַ"], ["\u05B5", "צירי", "אֵ"], ["\u05B6", "סגול", "אֶ"], ["\u05B4", "חיריק", "אִ"], ["\u05B9", "חולם", "אֹ"], ["\u05BB", "קובוץ", "אֻ"], ["\u05B0", "שווא", "אְ"]];
const STEPS = ["אותיות", "תנועות", "הברות", "מילים של שתי אותיות", "מילים של שלוש אותיות", "מילים ארוכות", "כתב רש״י"];
const store = createLocalStore<number[]>("sefer:read-steps", [], (r) => (Array.isArray(r) ? r.filter((x): x is number => typeof x === "number") : []));

function say(t: string) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = "he-IL"; u.rate = 0.7;
  speechSynthesis.speak(u);
}

export default function ReadHebrew({ levels }: { levels: string[][] }) {
  const done = store.use();
  const [step, setStep] = useState(0), [v, setV] = useState(0), [page, setPage] = useState(0);
  const go = (n: number) => { setStep(n); setPage(0); };
  const tile = "press flex min-h-20 flex-col items-center justify-center rounded-xl border border-line bg-surface px-3 py-2 hover:border-accent";
  const btn = "press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent";
  const list = levels[step - 3] ?? [], part = list.slice(page * 20, page * 20 + 20), pages = Math.ceil(list.length / 20);
  return (
    <div className="mt-8" data-read>
      <ol className="flex flex-wrap gap-2">{STEPS.map((s, i) => <li key={s}><button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)} className={`press min-h-12 rounded-lg border px-4 font-semibold ${i === step ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{i + 1}. {s}{done.includes(i) ? " (סיימתי)" : ""}</button></li>)}</ol>
      <h2 className="mt-8 font-serif text-3xl font-bold">{STEPS[step]}</h2>
      {step === 2 && <div role="group" aria-label="בחירת תנועה" className="mt-4 flex flex-wrap gap-2">{VOWELS.slice(0, 7).map(([, n, ex], i) => <button key={n} type="button" aria-pressed={i === v} onClick={() => setV(i)} className={`press min-h-12 rounded-lg border px-4 ${i === v ? "border-accent bg-accent text-bg" : "border-line"}`}><span className="font-serif text-2xl">{ex}</span> {n}</button>)}</div>}
      <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5" data-tiles>
        {step === 0 && LETTERS.map(([l, n]) => <li key={l}><button type="button" onClick={() => say(n)} className={`${tile} w-full`}><span className="font-serif text-5xl font-bold">{l}</span><span className="text-muted">{n}</span></button></li>)}
        {step === 1 && VOWELS.map(([, n, ex]) => <li key={n}><button type="button" onClick={() => say(ex)} className={`${tile} w-full`}><span className="font-serif text-5xl">{ex}</span><span className="text-muted">{n}</span></button></li>)}
        {step === 2 && LETTERS.slice(0, 22).map(([l]) => <li key={l}><button type="button" onClick={() => say(l + VOWELS[v][0])} className={`${tile} w-full`}><span className="font-serif text-5xl">{l + VOWELS[v][0]}</span></button></li>)}
        {step >= 3 && step <= 5 && part.map((w) => <li key={w}><button type="button" onClick={() => say(w)} className={`${tile} w-full`}><span className="font-serif text-3xl sm:text-4xl">{w}</span></button></li>)}
        {step === 6 && LETTERS.map(([l, n]) => <li key={l} className={tile}><span className="flex items-center gap-4"><span className="font-serif text-4xl">{l}</span><span className="text-5xl" style={{ fontFamily: '"Noto Rashi Hebrew"' }} aria-hidden>{l}</span></span><span className="text-muted">{n}</span></li>)}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        {pages > 1 && step >= 3 && step <= 5 && <button type="button" className={btn} onClick={() => setPage((page + 1) % pages)}>עוד מילים</button>}
        <button type="button" className="press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg" onClick={() => { store.set((d) => (d.includes(step) ? d : [...d, step])); if (step < 6) go(step + 1); }}>{step < 6 ? "סיימתי, לשלב הבא" : "סיימתי"}</button>
      </div>
    </div>
  );
}
