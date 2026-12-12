"use client";

import { useEffect, useRef, useState } from "react";
import { useClientValue } from "@/lib/local-store";

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** הכתבה: כתיבת הערה בקול (Web Speech API, עברית). בדפדפן בלי תמיכה — הכפתור לא מוצג */
export default function Dictation({ onText }: { onText: (t: string) => void }) {
  const supported = useClientValue(() => !!recognitionCtor(), false);
  const [on, setOn] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  useEffect(() => () => rec.current?.stop(), []);
  if (!supported) return null;

  const toggle = () => {
    if (on) return rec.current?.stop();
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "he-IL";
    r.interimResults = false;
    r.continuous = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim());
    };
    r.onerror = (e) => setErr(e.error === "not-allowed" ? "צריך לאשר גישה למיקרופון" : "ההכתבה נעצרה — נסו שוב");
    r.onend = () => setOn(false);
    rec.current = r;
    setErr(null);
    try {
      r.start();
      setOn(true);
    } catch {
      setErr("לא הצלחנו להפעיל את המיקרופון");
    }
  };

  return (
    <>
      <button type="button" onClick={toggle} aria-pressed={on} className={`press rounded-full border px-3 py-1 text-xs ${on ? "animate-pulse border-red-500 text-red-600" : "border-line"}`} data-dictation>
        {on ? "⏹ עצירת הכתבה" : "🎙️ הכתבה"}
      </button>
      {err && <span role="alert" className="self-center text-[11px] text-red-600">{err}</span>}
    </>
  );
}
