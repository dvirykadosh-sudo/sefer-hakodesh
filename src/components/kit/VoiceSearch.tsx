"use client";

import { useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { useClientValue } from "@/lib/local-store";
import { toast } from "@/lib/toast";

type Rec = { lang: string; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error?: string }) => void) | null };
const ctor = () => { const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }; return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null; };
/** חיפוש בדיבור. הזיהוי נעשה בידי הדפדפן */
export default function VoiceSearch({ onText }: { onText: (t: string) => void }) {
  const can = useClientValue(() => !!ctor(), false), [on, setOn] = useState(false), rec = useRef<Rec | null>(null);
  if (!can) return null;
  const go = () => { if (on) return rec.current?.stop(); const r = new (ctor()!)(); rec.current = r; r.lang = "he-IL"; r.onresult = (e) => onText(e.results[0][0].transcript); r.onend = () => setOn(false); r.onerror = (e) => { setOn(false); if (e.error !== "no-speech" && e.error !== "aborted") toast("אין גישה למיקרופון", "⚠️"); }; r.start(); setOn(true); };
  return <button type="button" className="vs-b" data-on={on || undefined} aria-pressed={on} aria-label={on ? "עצירת ההאזנה" : "חיפוש בדיבור"} title="הדיבור מזוהה בידי הדפדפן" onClick={go}><Icon name="sound" />{on && <span aria-hidden><i /><i /><i /><i /></span>}</button>;
}
