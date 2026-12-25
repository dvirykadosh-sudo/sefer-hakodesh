"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const ART = ["library", "sunrise-scroll", "olive", "synagogue"];
export default function WaitScreen({ verses }: { verses: { he: string; t: string }[] }) {
  const [title, setTitle] = useState(""), [min, setMin] = useState(5), [end, setEnd] = useState(0), [now, setNow] = useState(0), box = useRef<HTMLElement>(null);
  useEffect(() => { if (!end) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, [end]);
  const left = end ? Math.max(0, Math.round((end - now) / 1000)) : 0, i = end ? Math.floor(Math.max(0, min * 60 - left) / 40) : 0, v = verses[i % verses.length], B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
  const start = () => { const t = Date.now(); setNow(t); setEnd(t + min * 60_000); void box.current?.requestFullscreen?.().catch(() => {}); };
  const stop = () => { setEnd(0); if (document.fullscreenElement) void document.exitFullscreen(); };
  return (
    <section ref={box} className={end ? "wait-on" : "mx-auto max-w-3xl px-4 py-8"} aria-label="מסך המתנה" data-wait={end ? "on" : "off"}>
      {end ? <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/scenes/${ART[i % ART.length]}.webp`} alt="" />
        <div><p className="wait-t">{title.trim() || "עוד מעט מתחילים"}</p><p className="wait-v">{v.t}</p><p className="wait-r">{v.he}</p><p role="timer" className="wait-c">{left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "מתחילים"}</p><button type="button" onClick={stop}>סיום</button></div>
      </> : <>
        <nav aria-label="נתיב"><Link href="/teach" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">למורים</Link></nav>
        <h1 className="mt-4 font-serif text-5xl font-bold sm:text-7xl">מסך המתנה לשיעור</h1><p className="mt-4 text-lg text-muted">פסוק, ציור וספירה לאחור, על כל המסך. הפסוק מתחלף כל ארבעים שניות.</p>
        <label className="mt-8 block text-lg">כותרת, אם רוצים<input value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="שיעור בפרשת השבוע" className="mt-1 block min-h-12 w-full max-w-lg rounded-lg border border-line bg-surface px-3" /></label>
        <div role="group" aria-label="כמה דקות" className="mt-5 flex flex-wrap gap-2">{[2, 5, 10, 15, 30].map((m) => <button key={m} type="button" className={B} aria-pressed={min === m} onClick={() => setMin(m)}>{m} דקות</button>)}</div>
        <button type="button" className="press mt-6 min-h-14 rounded-lg bg-accent px-10 text-xl font-bold text-bg" onClick={start}>הצגה על המסך</button></>}
    </section>
  );
}
