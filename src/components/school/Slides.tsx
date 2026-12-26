"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ART } from "@/data/kid-art";

export interface Slide { k: "title" | "text" | "verse" | "hide"; h: string; x: string; art?: string[] }

/** מצגת למסך הכיתה: מקלדת, שלט ולחיצה. שקופית "hide" נפתחת רק בלחיצה נוספת */
export default function Slides({ slides, back, title, scene }: { slides: Slide[]; back: string; title: string; /** ציור רקע לכל המצגת */ scene?: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const s = slides[i], hidden = s.k === "hide" && !open;
  const go = useCallback((d: number) => {
    if (d > 0 && slides[i].k === "hide" && !open) { setOpen(true); return; }
    setOpen(false);
    setI(Math.min(slides.length - 1, Math.max(0, i + d)));
  }, [i, open, slides]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("a,button") && (e.key === " " || e.key === "Enter")) return;
      // בעברית מתקדמים שמאלה
      if (["ArrowLeft", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowRight", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [go]);
  const long = s.x.length > 420 ? "sl-s" : s.x.length > 200 ? "sl-m" : "sl-l";
  const btn = "press min-h-12 rounded-lg border border-line px-6 text-lg font-semibold hover:border-accent disabled:opacity-100 disabled:text-muted";
  return (
    <main className={`slides${scene ? " sl-pic" : ""}`} aria-label={`מצגת: ${title}`} data-slides data-kind={s.k}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {scene && <img src={`/scenes/${scene}.webp`} alt="" style={{ objectPosition: `${50 + ((i * 23) % 50) - 25}% 50%` }} />}
      <div className="slide" aria-live="polite" data-slide={i}>
        {s.k === "title" ? <><p>{s.h}</p><h1>{s.x}</h1></> : <><h1 className="sl-h">{s.h}</h1>{hidden ? <button type="button" className={btn} onClick={() => setOpen(true)} data-reveal>גילוי התשובה</button> : <p className={`${long} ${s.k === "verse" ? "text-source" : ""}`}>{s.x}</p>}</>}
        {s.art && !hidden && <ul className="sl-art">{s.art.map((k) => <li key={k}><svg viewBox="0 0 100 100" className="k-art" aria-hidden dangerouslySetInnerHTML={{ __html: ART[k] ?? "" }} /></li>)}</ul>}
      </div>
      <nav aria-label="ניווט במצגת" className="sl-nav">
        <button type="button" className={btn} onClick={() => go(-1)} disabled={i === 0}>הקודם</button>
        <span>{i + 1} מתוך {slides.length}</span>
        <button type="button" className={btn} onClick={() => go(1)} disabled={i === slides.length - 1 && !hidden} data-slide-next>הבא</button>
        <button type="button" className={btn} onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.().catch(() => {}); }}>מסך מלא</button>
        <Link href={back} className={`${btn} inline-flex items-center`}>יציאה</Link>
      </nav>
    </main>
  );
}
