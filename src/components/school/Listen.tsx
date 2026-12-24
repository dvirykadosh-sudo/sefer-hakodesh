"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { createLocalStore } from "@/lib/local-store";

const rate = createLocalStore<number>("sefer:listen-rate", 0.9, (r) => (typeof r === "number" && r >= 0.5 && r <= 1.5 ? r : 0.9));

/** הקראת הדף בקול של המכשיר, פסקה אחרי פסקה. target הוא האזור שמקריאים; שם הוי״ה נקרא ״השם״ */
export default function Listen({ target }: { target: string }) {
  const speed = rate.use(), [on, setOn] = useState(false), [msg, setMsg] = useState(""), run = useRef(0);
  const stop = () => { run.current++; window.speechSynthesis?.cancel(); setOn(false); };
  useEffect(() => () => { run.current++; window.speechSynthesis?.cancel(); }, []);
  const start = () => {
    const syn = window.speechSynthesis;
    if (!syn) return setMsg("בדפדפן הזה אין הקראה.");
    const voices = syn.getVoices();
    if (voices.length && !voices.some((v) => /^(he|iw)/i.test(v.lang))) return setMsg("במכשיר הזה אין קול בעברית. אפשר להוסיף קול בהגדרות המכשיר.");
    const parts = [...document.querySelectorAll<HTMLElement>(`${target} :is(h2, h3, p, li)`)].filter((e) => !e.closest(".no-print") && !e.querySelector("p, li, h2, h3")).map((e) => (e.textContent ?? "").replace(/י[\u0591-\u05c7]*ה[\u0591-\u05c7]*ו[\u0591-\u05c7]*ה(?![א-ת])[\u0591-\u05c7]*/g, "השם").trim()).filter(Boolean);
    const id = ++run.current;
    syn.cancel(); setMsg(""); setOn(true);
    const next = (i: number) => {
      if (id !== run.current) return;
      if (i >= parts.length) return setOn(false);
      const u = new SpeechSynthesisUtterance(parts[i]);
      u.lang = "he-IL"; u.rate = rate.get();
      u.onend = () => next(i + 1);
      u.onerror = () => { if (id === run.current) { setOn(false); setMsg("ההקראה נעצרה. אפשר לנסות שוב."); } };
      syn.speak(u);
    };
    next(0);
  };
  return (
    <div className="no-print mt-5 flex flex-wrap items-center gap-3" data-listen>
      <button type="button" onClick={on ? stop : start} aria-pressed={on} className="press inline-flex min-h-12 items-center gap-2 rounded-lg border border-line px-5 font-semibold hover:border-accent"><Icon name={on ? "stop" : "sound"} /> {on ? "עצירה" : "האזנה"}</button>
      <label className="inline-flex items-center gap-2">מהירות<select value={speed} onChange={(e) => rate.set(Number(e.target.value))} className="min-h-12 rounded-lg border border-line bg-bg px-3"><option value={0.7}>איטית</option><option value={0.9}>רגילה</option><option value={1.2}>מהירה</option></select></label>
      <span role="status" className="text-muted">{msg}</span>
    </div>
  );
}
