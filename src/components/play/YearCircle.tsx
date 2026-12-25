"use client";

import Link from "next/link";
import { useState } from "react";
export interface YM { he: string; len: number; from: string; mazal: string; scene: string; ev: { d: number; dh: string; t: string; href: string }[] }
const pt = (a: number, r: number) => `${(300 + r * Math.sin(a)).toFixed(1)} ${(300 - r * Math.cos(a)).toFixed(1)}`;
const TONE = ["#c7783a", "#8a6a3f", "#4a6fa8", "#3a5a8f", "#4f7f9a", "#6f8f5f", "#5f9f57", "#7fae4f", "#b9a83c", "#d0902f", "#b0573a", "#a8683a", "#c08a3a"];
/** מעגל השנה: כל חודש בגודל ימיו, והחגים במקומם */
export default function YearCircle({ months, now, year }: { months: YM[]; now: { m: number; d: number }; year: string }) {
  const [i, setI] = useState(now.m), total = months.reduce((s, m) => s + m.len, 0), T = 2 * Math.PI;
  const at = months.map((_, k) => months.slice(0, k).reduce((s, m) => s + m.len, 0)), ang = (k: number, d: number) => (-(at[k] + d) / total) * T, c = months[i];
  return (
    <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]" data-year>
      <svg viewBox="0 0 600 600" className="year-ring" role="group" aria-label={`מעגל שנת ${year}`}>
        {months.map((m, k) => { const a = ang(k, 0), b = ang(k, m.len), mid = (a + b) / 2, on = i === k; return (
          <g key={m.he} role="button" tabIndex={0} aria-pressed={on} aria-label={m.he} onClick={() => setI(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setI(k); } }}>
            <path d={`M${pt(a, 285)}A285 285 0 0 0 ${pt(b, 285)}L${pt(b, 165)}A165 165 0 0 1 ${pt(a, 165)}Z`} fill={TONE[k % 13]} opacity={on ? 1 : 0.55} stroke="var(--bg)" strokeWidth="4" />
            <text x={300 + 222 * Math.sin(mid)} y={300 - 222 * Math.cos(mid) + 8} textAnchor="middle" fontSize="25" fontWeight="700" fill="#fff" stroke="#1b1208" strokeWidth="5" paintOrder="stroke">{m.he}</text>
            {m.ev.map((e) => { const [x, y] = pt(ang(k, e.d - 0.5), 272).split(" "); return <circle key={e.t} cx={x} cy={y} r="6.500" fill="#fff3cf" stroke="#1b1208" strokeWidth="2" />; })}
          </g>); })}
        <g transform={`rotate(${((ang(now.m, now.d - 0.5) * 180) / Math.PI).toFixed(2)} 300 300)`} aria-hidden><path d="M300 170L290 142h20Z" fill="var(--gold)" /><path d="M300 170v42" stroke="var(--gold)" strokeWidth="4" /></g>
        <text x="300" y="296" textAnchor="middle" fontSize="28" fill="var(--muted)">שנת</text><text x="300" y="342" textAnchor="middle" fontSize="48" fontWeight="700" fill="var(--ink)" className="font-serif">{year}</text>
      </svg>
      <div aria-live="polite">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/scenes/${c.scene}-s.webp`} alt="" width={800} height={450} className="aspect-video w-full rounded-xl object-cover" />
        <h2 className="mt-4 font-serif text-5xl font-bold">{c.he}</h2><p className="mt-2 text-lg text-muted">{c.len} ימים. ראש החודש: {c.from}. מזל {c.mazal}.</p>
        {c.ev.length ? <ul className="mt-3">{c.ev.map((e) => <li key={e.t} className="border-b border-line"><Link href={e.href} className="flex min-h-12 items-center justify-between gap-4 text-lg hover:text-accent"><b>{e.t}</b><span className="text-muted">{e.dh}</span></Link></li>)}</ul> : <p className="mt-3 text-lg">אין בחודש הזה חג או צום.</p>}
      </div>
    </div>
  );
}
