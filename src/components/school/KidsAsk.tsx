"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { hebrewVoice, speakSequence, ttsSupported } from "@/lib/browser-tools";

/** הקראת הסיפור ושאלות שנפתחות בלחיצה. בלי קול עברי במכשיר אומרים זאת במקום לשתוק */
export default function KidsAsk({ text, qa }: { text: string; qa: [string, string][] }) {
  const stop = useRef<(() => void) | null>(null);
  const [on, setOn] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => () => stop.current?.(), []);
  const toggle = () => {
    if (on) { stop.current?.(); setOn(false); return; }
    if (!ttsSupported() || !hebrewVoice()) { setNote("במכשיר הזה אין קול עברי להקראה."); return; }
    setNote("");
    setOn(true);
    const parts = text.split(/(?<=[.!?])\s+/).map((t, id) => ({ id, text: t }));
    stop.current = speakSequence(parts, 0.85, () => {}, { pauseMs: 350, onDone: () => setOn(false) });
  };
  return (
    <>
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button type="button" onClick={toggle} aria-pressed={on} className="press inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-6 font-semibold text-bg" data-kid-read><Icon name={on ? "stop" : "sound"} /> {on ? "עצירה" : "הקראת הסיפור"}</button>
        <p role="status" className="text-muted">{note}</p>
      </div>
      <section className="mt-12" aria-labelledby="k-q">
        <h2 id="k-q" className="font-serif text-3xl font-bold">מי יודע?</h2>
        <ul className="mt-3">{qa.map(([q, a]) => <li key={q} className="border-b border-line"><details><summary className="flex min-h-14 cursor-pointer items-center text-xl font-semibold">{q}</summary><p className="pb-4 text-xl text-accent">{a}</p></details></li>)}</ul>
      </section>
    </>
  );
}
