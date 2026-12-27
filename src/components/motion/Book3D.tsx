"use client";

import { useEffect, useRef } from "react";
import { BackArt, SpineArt } from "@/components/ui/Binding";
import { motionOk } from "@/lib/motion";

/**
 * כריכה תלת-ממדית: נפתחת בכניסה, ואפשר לסובב אותה בגרירה עד הכריכה האחורית.
 * העובי לפי אורך הספר, רצועות וזהב על השדרה, וברק שזז עם העכבר.
 */
export default function Book3D({ src, alt, words = 60000, title = "", back, color }: { src: string; alt: string; words?: number; title?: string; back?: string; color?: string }) {
  const body = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const turn = useRef(-16);
  const skip = useRef(false);
  const th = Math.round(12 + Math.min(1, Math.sqrt(words / 400000)) * 24);
  const move = (e: React.PointerEvent) => {
    const el = body.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    el.style.setProperty("--shine", `${Math.round(((e.clientX - r.left) / r.width) * 100)}%`);
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6 && !d.moved) {
      d.moved = true;
      el.setAttribute("data-drag", "");
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moved) {
      turn.current = d.from + dx * 0.9;
      el.style.setProperty("--ry", `${turn.current}deg`);
    }
  };
  const end = () => {
    const d = drag.current, el = body.current;
    drag.current = null;
    if (!d?.moved || !el) return;
    skip.current = true;
    setTimeout(() => (skip.current = false), 60);
    // נחים על הצד הקרוב: הכריכה הקדמית או האחורית
    const half = Math.round((turn.current + 16) / 180);
    turn.current = half * 180 - 16;
    el.removeAttribute("data-drag");
    el.style.setProperty("--ry", `${turn.current}deg`);
  };
  // הכפתור שליד הספר (TurnBook) הופך אותו אל הגב ובחזרה
  useEffect(() => {
    const on = () => { turn.current += turn.current > 90 ? -180 : 180; body.current?.style.setProperty("--ry", `${turn.current}deg`); };
    addEventListener("sefer:turn-book", on);
    return () => removeEventListener("sefer:turn-book", on);
  }, []);
  return (
    <div
      className="book3d"
      data-book3d
      style={{ "--th": `${th}px`, "--bc": color } as React.CSSProperties}
      onPointerDown={(e) => {
        if (!motionOk()) return;
        drag.current = { x: e.clientX, from: turn.current, moved: false };
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (skip.current) (e.preventDefault(), e.stopPropagation());
      }}
    >
      <div ref={body} className="book3d-body">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={260} height={368} className="book3d-cover" draggable={false} />
        <span className="book3d-shine" aria-hidden="true" />
        <span className="book3d-spine" aria-hidden="true"><SpineArt he={title} /></span>
        <span className="book3d-pages" aria-hidden="true" />
        <span className="book3d-back" aria-hidden="true"><BackArt he={title} verse={back} /></span>
        <span className="book3d-ribbon" aria-hidden="true" />
      </div>
      <span className="book3d-shadow" aria-hidden="true" />
    </div>
  );
}
