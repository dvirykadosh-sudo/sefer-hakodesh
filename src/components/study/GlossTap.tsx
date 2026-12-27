"use client";
import { useEffect, useRef, useState } from "react";
/** נגיעה במונח או בראשי תיבות שמסומנים בטקסט פותחת את הפירוש ליד המילה. בעכבר הפירוש מופיע גם בריחוף */
export default function GlossTap() {
  const [at, setAt] = useState<{ w: string; m: string; x: number; y: number; up: boolean } | null>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null, a = el?.closest?.<HTMLElement>("abbr.gloss");
      if (!a) { if (!box.current?.contains(el)) setAt(null); return; }
      const r = a.getBoundingClientRect(), m = a.title || a.dataset.m || "";
      if (m) setAt({ w: a.textContent ?? "", m, x: Math.min(Math.max(r.left + r.width / 2, 150), innerWidth - 150), up: r.bottom > innerHeight - 150, y: r.bottom > innerHeight - 150 ? r.top - 8 : r.bottom + 8 });
    };
    const off = () => setAt(null), key = (e: KeyboardEvent) => { if (e.key === "Escape") setAt(null); };
    document.addEventListener("click", tap); document.addEventListener("keydown", key); addEventListener("scroll", off, { passive: true, capture: true });
    return () => { document.removeEventListener("click", tap); document.removeEventListener("keydown", key); removeEventListener("scroll", off, true); };
  }, []);
  return <div role="status" aria-live="polite">{at && <div ref={box} data-gloss-tap className="no-print fixed z-50 w-max max-w-[17rem] rounded-xl border border-gold bg-surface px-4 py-3 text-center shadow-lg" style={{ left: at.x, top: at.y, transform: `translate(-50%, ${at.up ? "-100%" : "0"})` }}><b className="font-serif text-xl">{at.w}</b><p className="text-lg leading-snug">{at.m}</p></div>}</div>;
}
