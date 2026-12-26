"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";

export interface Star { en: string; he: string; href: string; g: number; size: number; units: string }
/** מפת כוכבים: כל כוכב הוא ספר, כל קבוצה היא תחום. גרירה, גלגלת או צביטה מקרבות */
export default function StarMap({ stars, groups }: { stars: Star[]; groups: string[] }) {
  const W = 1200, H = 800, [v, setV] = useState({ x: 0, y: 0, k: 1 }), [pick, setPick] = useState<Star | null>(null), pts = useRef(new Map<number, { x: number; y: number }>()), moved = useRef(0), svg = useRef<SVGSVGElement>(null);
  const placed = useMemo(() => {
    const centers = groups.map((_, i) => { const c = i % 4, r = Math.floor(i / 4); return { x: 165 + c * 290 + (r ? 20 : -10), y: 215 + r * 370 }; });
    const seen = groups.map(() => 0), n = groups.map((_, g) => stars.filter((s) => s.g === g).length);
    return { centers, list: stars.map((s) => { const i = seen[s.g]++, a = i * 2.39996, r = Math.sqrt((i + 0.6) / n[s.g]) * 128; return { ...s, x: centers[s.g].x + Math.cos(a) * r, y: centers[s.g].y + Math.sin(a) * r * 1.06, r: 2.4 + s.size * 5 }; }) };
  }, [stars, groups]);
  const clamp = (x: { x: number; y: number; k: number }) => { const k = Math.min(7, Math.max(1, x.k)); return { k, x: Math.min(0, Math.max(W - W * k, x.x)), y: Math.min(0, Math.max(H - H * k, x.y)) }; };
  const pt = (cx: number, cy: number) => { const m = svg.current!.getScreenCTM()!; return { x: (cx - m.e) / m.a, y: (cy - m.f) / m.d }; };
  const zoom = (f: number, p = { x: W / 2, y: H / 2 }) => setV((o) => { const k = Math.min(7, Math.max(1, o.k * f)), q = k / o.k; return clamp({ k, x: p.x - (p.x - o.x) * q, y: p.y - (p.y - o.y) * q }); });
  const move = (e: React.PointerEvent) => {
    const l = pts.current, old = l.get(e.pointerId); if (!old) return;
    const now = { x: e.clientX, y: e.clientY };
    if (l.size === 1) { const a = pt(old.x, old.y), b = pt(now.x, now.y); moved.current += Math.hypot(now.x - old.x, now.y - old.y); setV((o) => clamp({ ...o, x: o.x + b.x - a.x, y: o.y + b.y - a.y })); }
    else { const other = [...l.entries()].find(([i]) => i !== e.pointerId)![1], d0 = Math.hypot(old.x - other.x, old.y - other.y), d1 = Math.hypot(now.x - other.x, now.y - other.y); if (d0 > 5) zoom(d1 / d0, pt((now.x + other.x) / 2, (now.y + other.y) / 2)); moved.current += 9; }
    l.set(e.pointerId, now);
  };
  const B = "press grid min-h-12 min-w-12 place-items-center rounded-lg border border-white/40 bg-[#0b1430]/80 text-2xl text-white";
  return (
    <div className="stars-map" data-star-map={stars.length} data-k={v.k.toFixed(2)}>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="מפת הספרים" onPointerDown={(e) => { pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.current.size === 1) moved.current = 0; }} onPointerMove={move} onPointerUp={(e) => pts.current.delete(e.pointerId)} onPointerCancel={(e) => pts.current.delete(e.pointerId)} onPointerLeave={(e) => pts.current.delete(e.pointerId)} onWheel={(e) => zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18, pt(e.clientX, e.clientY))}>
        {Array.from({ length: 170 }, (_, i) => <circle key={i} cx={(i * 197.3) % W} cy={(i * 131.7) % H} r={0.5 + (i % 4) * 0.28} fill="#cfe0ff" opacity={0.18 + (i % 5) * 0.07} />)}
        <g transform={`translate(${v.x} ${v.y}) scale(${v.k})`}>
          {groups.map((g, i) => { const l = placed.list.filter((s) => s.g === i); return <g key={g}><path d={l.slice(0, 26).map((s, k) => `${k ? "L" : "M"}${s.x.toFixed(1)} ${s.y.toFixed(1)}`).join("")} fill="none" stroke="#8fb4ea" strokeWidth={0.6 / v.k} opacity=".28" /><text x={placed.centers[i].x} y={placed.centers[i].y - 152} textAnchor="middle" fontSize={34 / Math.sqrt(v.k)} className="sm-g">{g}</text></g>; })}
          {placed.list.map((s) => <g key={s.en} className="sm-s" onClick={() => { if (moved.current < 7) { setPick(s); if (v.k < 3) setV(clamp({ k: 3.4, x: W / 2 - s.x * 3.4, y: H / 2 - s.y * 3.4 })); } }}><circle cx={s.x} cy={s.y} r={Math.max(9, 15 / v.k)} fill="transparent" /><circle cx={s.x} cy={s.y} r={s.r * 2.1} fill="#f3cf72" opacity={pick?.en === s.en ? 0.5 : 0.16} /><circle cx={s.x} cy={s.y} r={s.r * 0.62} fill="#fff4d2" />{v.k > 2.2 && <text x={s.x} y={s.y + s.r + 4.6} textAnchor="middle" fontSize={13 / v.k} className="sm-t">{s.he}</text>}</g>)}
        </g>
      </svg>
      <div className="sm-bar"><button type="button" className={B} aria-label="התקרבות" onClick={() => zoom(1.6)}>+</button><button type="button" className={B} aria-label="התרחקות" onClick={() => zoom(1 / 1.6)}>−</button><button type="button" className={`${B} px-4 !text-base`} onClick={() => { setV({ x: 0, y: 0, k: 1 }); setPick(null); }}>כל השמיים</button></div>
      {pick && <Link href={pick.href} className="sm-card" data-star-pick><b>{pick.he}</b><span>{groups[pick.g]}, {pick.units}</span><u>לדף הספר</u></Link>}
    </div>
  );
}
