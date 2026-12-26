"use client";

import { useRef, useState } from "react";

/** מגילה על שני עמודים: נגללת לרוחב, עמודה אחר עמודה */
export default function MegillahRoll({ he, text }: { he: string; text: string[] }) {
  const [on, setOn] = useState(false), roll = useRef<HTMLDivElement>(null), d = useRef<{ x: number; s: number } | null>(null), [p, setP] = useState(0);
  const go = (n: number) => roll.current?.scrollBy({ left: -n * roll.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div data-megillah={on ? "open" : "closed"}>
      <div className="mgr" data-on={on || undefined} style={{ ["--p" as string]: p }}>
        <i className="mgr-r" aria-hidden /><div ref={roll} className="mgr-k" tabIndex={on ? 0 : -1} role="region" aria-label={`מגילת ${he}`} onScroll={(e) => { const el = e.currentTarget; setP(Math.abs(el.scrollLeft) / Math.max(1, el.scrollWidth - el.clientWidth)); }}
          onPointerDown={(e) => { if (e.pointerType === "mouse") { d.current = { x: e.clientX, s: e.currentTarget.scrollLeft }; } }} onPointerMove={(e) => { if (d.current) e.currentTarget.scrollLeft = d.current.s - (e.clientX - d.current.x); }} onPointerUp={() => { d.current = null; }} onPointerLeave={() => { d.current = null; }}>
          <div className="mgr-t">{text.map((c, i) => <p key={i}>{c}</p>)}</div></div><i className="mgr-r" aria-hidden />
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><button type="button" className="press min-h-12 rounded-lg bg-accent px-7 text-lg font-bold text-bg" onClick={() => setOn(!on)}>{on ? "גלילת המגילה" : "פתיחת המגילה"}</button>{on && <><button type="button" className="press min-h-12 rounded-lg border border-line px-5 text-lg" onClick={() => go(-1)}>לעמודה הקודמת</button><button type="button" className="press min-h-12 rounded-lg border border-line px-5 text-lg" onClick={() => go(1)}>לעמודה הבאה</button></>}</div>
    </div>
  );
}
