"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ERA_BG, LAYERS, type Span } from "@/data/eras";
import { toHebrewNumeral } from "@/lib/refs";

const he = (y: number) => { const t = Math.floor(y / 1000), r = y % 1000; return `${t ? ["א", "ב", "ג", "ד", "ה"][t - 1] + "׳" : ""}${r ? toHebrewNumeral(r) : ""}`; };
const END = 3850;
/** ציר זמן רחב: נופי התקופות ברקע, ושכבות של אישים, מלכים, נביאים ואומות. צביטה או כפתורים משנים את המתיחה */
export default function WideTime() {
  const [z, setZ] = useState(0.55), [off, setOff] = useState<string[]>([]), [on, setOn] = useState<Span | null>(null), box = useRef<HTMLDivElement>(null), pin = useRef(new Map<number, number>()), base = useRef<[number, number]>([0, 1]);
  const zoom = (n: number) => { const b = box.current!, q = Math.max(0.28, Math.min(3, n)), c = (Math.abs(b.scrollLeft) + b.clientWidth / 2) / z; setZ(q); requestAnimationFrame(() => { b.scrollLeft = -(c * q - b.clientWidth / 2); }); };
  const step = z > 1.4 ? 50 : z > 0.7 ? 100 : 250, rows = LAYERS.filter((l) => !off.includes(l.id)).map((l) => { const ends: number[] = []; return { ...l, p: l.s.map((s) => { const w = Math.max((s[2] - s[1]) * z, s[0].length * 11 + 22), x = s[1] * z; let r = ends.findIndex((e) => e < x); if (r < 0) r = ends.length; ends[r] = x + w + 6; return { s, x, w, r }; }), n: 0, get h() { return Math.max(1, ends.length); } }; });
  const jump = (y: number, wide: number) => { const b = box.current!, q = Math.max(0.28, Math.min(3, (b.clientWidth / wide) * 0.92)); setZ(q); requestAnimationFrame(() => { b.scrollLeft = -(y * q - 20); }); };
  return (
    <section className="mt-8" aria-label="ציר זמן רחב" data-widetime>
      <div className="so-v">{ERA_BG.map(([t, a, b]) => <button key={t} type="button" onClick={() => jump(a, b - a)}>{t}</button>)}</div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">{LAYERS.map((l) => <label key={l.id} className="flex min-h-11 items-center gap-2 text-lg"><input type="checkbox" className="size-5" checked={!off.includes(l.id)} onChange={() => setOff((o) => (o.includes(l.id) ? o.filter((x) => x !== l.id) : [...o, l.id]))} /><i className="inline-block size-4 rounded" style={{ background: l.c }} />{l.t}</label>)}<label className="flex min-h-11 items-center gap-2">מתיחה <input type="range" min={0.28} max={3} step={0.02} value={z} onChange={(e) => zoom(Number(e.target.value))} /></label></div>
      <div ref={box} className="wt" tabIndex={0} role="region" aria-label="הציר, גוללים לצד" onPointerDown={(e) => { if (e.pointerType === "touch") { pin.current.set(e.pointerId, e.clientX); if (pin.current.size === 2) { const [a, b] = [...pin.current.values()]; base.current = [Math.abs(a - b), z]; } } }} onPointerMove={(e) => { if (!pin.current.has(e.pointerId)) return; pin.current.set(e.pointerId, e.clientX); if (pin.current.size === 2) { const [a, b] = [...pin.current.values()]; zoom((base.current[1] * Math.abs(a - b)) / Math.max(20, base.current[0])); } }} onPointerUp={(e) => pin.current.delete(e.pointerId)} onPointerCancel={(e) => pin.current.delete(e.pointerId)}>
        <div style={{ width: END * z + 20 }}>
          <div className="wt-bg">{ERA_BG.map(([t, a, b, s]) => <div key={t} style={{ insetInlineStart: a * z, width: (b - a) * z, backgroundImage: `linear-gradient(transparent 30%, #120c06 92%), url(/scenes/${s}.webp)` }}><b>{t}</b></div>)}</div>
          <div className="wt-ax">{Array.from({ length: Math.floor(END / step) + 1 }, (_, i) => i * step || 1).map((y) => <span key={y} style={{ insetInlineStart: y * z }}>{he(y)}</span>)}</div>
          {rows.map((l) => <div key={l.id} className="wt-r" style={{ height: l.h * 40 + 12 }}>{l.p.map(({ s, x, w, r }) => <button key={s[0]} type="button" aria-pressed={on === s} style={{ insetInlineStart: x, width: w, top: r * 40 + 6, background: `linear-gradient(${l.c}, ${l.c}) no-repeat 100% 100% / ${Math.max(6, (s[2] - s[1]) * z)}px 5px, color-mix(in oklab, ${l.c} 32%, #17110a)` }} onClick={() => setOn(s)}>{s[0]}</button>)}</div>)}
        </div>
      </div>
      <div role="status" className="so-x">{on ? <><b>{on[0]}</b>, {he(on[1])} עד {he(on[2])}. {on[3]} {on[4] && <Link href={on[4]}>למקור</Link>}</> : "לוחצים על תקופה כדי להגיע אליה, ועל שם כדי לקרוא עליו."}</div>
      <p className="text-muted">השנים לפי המניין המסורתי (סדר עולם) ומקורבות. שנות הנביאים לפי המלכים שהכתוב מזכיר. במחקר יש תאריכים אחרים.</p>
    </section>
  );
}
