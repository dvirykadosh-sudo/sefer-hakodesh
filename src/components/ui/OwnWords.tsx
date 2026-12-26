"use client";
import { useState } from "react";
import { ownWords } from "@/lib/listen";
import { sayWord } from "@/lib/pronounce";
/** מילון הגייה אישי: מילה, ואיך לומר אותה. נשמר במכשיר */
export default function OwnWords() {
  const w = ownWords.use(), [a, setA] = useState(""), [b, setB] = useState("");
  const say = (t: string) => { const u = new SpeechSynthesisUtterance(t); u.lang = "he-IL"; speechSynthesis?.cancel(); speechSynthesis?.speak(u); };
  const f = "mt-1 min-h-11 w-full rounded-lg border border-line bg-bg px-3";
  return (
    <div className="mt-5" data-own-words>
      <h3 className="font-bold">מילון הגייה</h3><p className="text-muted">ראשי תיבות ושמות חכמים כבר נקראים נכון. אם מילה נשמעת לא טוב, כתבו איך לומר אותה, רצוי בניקוד.</p>
      <form className="mt-2 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); const k = a.replace(/[\u0591-\u05c7]/g, "").replace(/"/g, "״").replace(/'/g, "׳").trim(); if (!k || !b.trim() || /\s/.test(k)) return; ownWords.set((p) => ({ ...p, [k]: b.trim() })); setA(""); setB(""); }}>
        <label>המילה<input value={a} onChange={(e) => setA(e.target.value)} maxLength={30} className={f} /></label><label>איך אומרים<input value={b} onChange={(e) => setB(e.target.value)} maxLength={60} className={f} /></label>
        <button type="button" className="btn btn-2" onClick={() => say(b || sayWord(a, w))}>לשמוע</button><button className="btn btn-1">לשמור</button></form>
      {Object.keys(w).length > 0 && <ul className="mt-3 divide-y divide-line border-y border-line">{Object.entries(w).map(([k, v]) => <li key={k} className="flex min-h-11 items-center gap-4"><b>{k}</b><span className="flex-1">{v}</span><button type="button" className="btn btn-3" aria-label={`מחיקת ${k}`} onClick={() => ownWords.set((p) => Object.fromEntries(Object.entries(p).filter(([x]) => x !== k)))}>מחיקה</button></li>)}</ul>}
    </div>
  );
}
