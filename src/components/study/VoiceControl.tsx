"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { parseVoice, type VoiceCommand } from "@/lib/voice-commands";

type Rec = { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
const engine = () => { const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };

/** מקשיב ברצף ומבצע פקודות. הדיבור מעובד בידי שירות הזיהוי של הדפדפן */
export default function VoiceControl({ onCommand, onClose }: { onCommand: (c: VoiceCommand) => void; onClose: () => void }) {
  const [msg, setMsg] = useState("מקשיבים. אפשר לומר: הבא, הקודם, הפרק הבא, הקרא, עצור, מפרשים, פתח תהילים כג");
  const cb = useRef(onCommand);
  cb.current = onCommand;
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const R = engine();
    if (!R) return setMsg("הדפדפן הזה לא תומך בזיהוי דיבור. נסו בכרום או באדג׳.");
    let on = true;
    const rec = new R();
    rec.lang = "he-IL";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const r = e.results[e.resultIndex];
      const said = r?.[0]?.transcript?.trim() ?? "";
      if (!said) return;
      const c = parseVoice(said);
      setMsg(c ? `שמענו: ${said}` : `שמענו "${said}", ואין פקודה כזאת`);
      if (c?.do === "close") close.current();
      else if (c) cb.current(c);
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { on = false; setMsg("אין הרשאה למיקרופון. אפשר לאשר אותה בהגדרות הדפדפן."); }
      else if (e.error === "network") { on = false; setMsg("שירות זיהוי הדיבור לא זמין כרגע."); }
    };
    // הדפדפן מפסיק מעצמו אחרי שתיקה: ממשיכים, אבל לא בלולאה מהירה כשהמנוע נכשל שוב ושוב
    let quick = 0;
    let began = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => { began = performance.now(); try { rec.start(); } catch { /* כבר פועל */ } };
    rec.onend = () => {
      if (!on) return;
      quick = performance.now() - began < 1500 ? quick + 1 : 0;
      if (quick >= 4) return setMsg("זיהוי הדיבור לא פועל בדפדפן הזה כרגע.");
      timer = setTimeout(start, 500);
    };
    try { rec.start(); } catch { setMsg("לא הצלחנו להפעיל את המיקרופון."); }
    return () => { on = false; clearTimeout(timer); rec.stop(); };
  }, []);
  return (
    <div role="region" aria-label="פקודות קוליות" className="no-print fixed inset-x-3 bottom-32 lg:bottom-20 z-50 mx-auto flex max-w-xl items-center gap-3 rounded-lg border border-accent bg-surface p-3 shadow-lg" data-voice-control>
      <Icon name="mic" className="text-xl text-accent" />
      <p role="status" className="min-w-0 flex-1 text-sm">{msg}</p>
      <button type="button" onClick={onClose} className="press min-h-9 rounded-md border border-line px-3 text-sm">סגירה</button>
    </div>
  );
}
