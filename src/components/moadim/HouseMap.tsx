"use client";
import { useState } from "react";
import { createLocalStore } from "@/lib/local-store";
type Room = { t: string; b: [number, number, number, number]; l: string[] };
const store = createLocalStore<string[]>("sefer:bedika", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string") : []));
/** מפת הבית: נוגעים בחדר, מסמנים מקומות, והחדר נצבע כשנגמר */
export default function HouseMap({ rooms }: { rooms: Room[] }) {
  const done = store.use(), [at, setAt] = useState(0), id = (r: Room, i: number) => `${r.t}:${i}`, count = (r: Room) => r.l.filter((_, i) => done.includes(id(r, i))).length;
  const all = rooms.reduce((s, r) => s + r.l.length, 0), n = rooms.reduce((s, r) => s + count(r), 0), R = rooms[at];
  return <div data-house><p role="status" className="mt-8 text-xl">{n === all ? "כל הבית נבדק. עכשיו מבטלים בלב ובפה." : `נבדקו ${n} מתוך ${all} מקומות.`}</p>
    <div className="mt-4 grid gap-10 lg:grid-cols-[1.6fr_1fr]"><svg viewBox="0 0 700 370" className="w-full" role="group" aria-label="מפת הבית">{rooms.map((r, i) => { const [x, y, w, h] = r.b, c = count(r), full = c === r.l.length; return <g key={r.t} role="button" tabIndex={0} aria-pressed={i === at} aria-label={`${r.t}: ${c} מתוך ${r.l.length}`} className="cursor-pointer" onClick={() => setAt(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setAt(i); } }}>
      <rect x={x} y={y} width={w} height={h} fill={full ? "var(--gold)" : "var(--surface)"} fillOpacity={full ? 0.35 : 1} stroke={i === at ? "var(--accent)" : "var(--muted)"} strokeWidth={i === at ? 6 : 2} /><rect x={x + 3} y={y + h - 3 - ((h - 6) * c) / r.l.length} width={w - 6} height={((h - 6) * c) / r.l.length} fill="var(--gold)" fillOpacity=".18" />
      <text x={x + w / 2} y={y + h / 2} textAnchor="middle" fontSize={w < 140 ? 19 : 26} fontWeight="700" fill="var(--text)">{w < 140 ? r.t.split(" ").map((s, k) => <tspan key={k} x={x + w / 2} dy={k ? 24 : -10}>{k ? ` ${s}` : s}</tspan>) : r.t}</text></g>; })}</svg>
      <section aria-live="polite"><h2 className="font-serif text-3xl font-bold">{R.t}</h2><ul className="mt-2">{R.l.map((t, i) => { const k = id(R, i); return <li key={k} className="border-b border-line"><label className="flex min-h-12 cursor-pointer items-center gap-3 text-xl"><input type="checkbox" className="size-6" checked={done.includes(k)} onChange={() => store.set((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]))} />{t}</label></li>; })}</ul><div className="mt-5 flex flex-wrap gap-3"><button type="button" className="btn btn-1" onClick={() => setAt((at + 1) % rooms.length)}>לחדר הבא</button>{n > 0 && <button type="button" className="btn btn-3" onClick={() => store.set([])}>להתחיל מחדש</button>}</div></section></div></div>;
}
