"use client";

import { useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import { cityPref, useCity } from "@/lib/city-pref";
import { ALL_MAPS, drawMap, spot } from "@/lib/maps";
import { CITIES, type City } from "@/lib/zmanim";

const R = 150, rad = Math.PI / 180;
/** היטל כדורי סביב נקודה */
const globe = (c: City) => (lon: number, lat: number): [number, number, boolean] => { const l = (lon - c.lon) * rad, a = lat * rad, b = c.lat * rad; return [R + R * Math.cos(a) * Math.sin(l), R - R * (Math.cos(b) * Math.sin(a) - Math.sin(b) * Math.cos(a) * Math.cos(l)), Math.sin(b) * Math.sin(a) + Math.cos(b) * Math.cos(a) * Math.cos(l) > 0]; };
const line = (p: ReturnType<typeof globe>, pts: [number, number][]) => { let s = "", on = false; for (const [x, y] of pts) { const [a, b, v] = p(x, y); if (v) s += `${on ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`; on = v; } return s; };
const range = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
/** מסלול ישר אל ירושלים על פני הכדור */
const way = (c: City): [number, number][] => { const v = (lon: number, lat: number) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)], a = v(c.lon, c.lat), b = v(35.235, 31.778); return range(0, 1, 0.02).map((t) => { const q = a.map((x, i) => x * (1 - t) + b[i] * t), n = Math.hypot(...q); return [Math.atan2(q[1], q[0]) / rad, Math.asin(q[2] / n) / rad]; }); };
/** בחירת עיר על מפת הארץ או על כדור הארץ */
export default function CityPick({ onPick }: { onPick?: () => void }) {
  const c = useCity(), [open, setOpen] = useState(false), pick = (x: City) => { cityPref.set((s) => ({ ...s, city: x.id, offset: null })); onPick?.(); };
  const il = CITIES.filter((x) => x.tz === "Asia/Jerusalem"), out = CITIES.filter((x) => x.tz !== "Asia/Jerusalem"), m = drawMap(ALL_MAPS.find((x) => x.f === "i") ?? ALL_MAPS[0], "i"), p = globe(c), far = !il.includes(c);
  const chip = (x: City) => <li key={x.id}><button type="button" className={`btn ${x.id === c.id ? "btn-1" : "btn-2"}`} aria-pressed={x.id === c.id} onClick={() => pick(x)}>{x.he}</button></li>;
  return (
    <>
      <button type="button" className="btn btn-2" onClick={() => setOpen(true)} aria-haspopup="dialog" data-city-pick>{c.he}, החלפה על המפה</button>
      {open && <InfoDialog wide title="באיזו עיר אתם?" onClose={() => setOpen(false)}><div className="cp">
        <div><svg viewBox={`0 0 ${m.w} ${m.h}`} role="group" aria-label="ערים בארץ ישראל" className="cp-il"><rect width={m.w} height={m.h} rx="24" fill="#efe0b9" />{m.sea.map((s) => <path key={s.slice(0, 40)} d={s} fill="#8fbccb" />)}{m.rivers.map((s) => <path key={s.slice(0, 40)} d={s} fill="none" stroke="#5f9ab0" strokeWidth="4" />)}
          {il.map((x) => { const q = spot("i", [x.lon, x.lat]); if (!q) return null; const near = x.id === "bnei-brak"; return <g key={x.id} role="button" tabIndex={0} aria-label={x.he} aria-pressed={x.id === c.id} onClick={() => pick(x)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(x); } }}><circle cx={q[0]} cy={q[1]} r="32" fill="transparent" /><circle cx={q[0]} cy={q[1]} r={x.id === c.id ? 17 : 11} fill={x.id === c.id ? "#9a2b1c" : "#4b3212"} stroke="#fff8e2" strokeWidth="3" /><text x={q[0] + (near ? 24 : -24)} y={q[1] + 10} textAnchor={near ? "start" : "end"} direction="ltr" fontSize="32" fontWeight="700" fill="#2f1f0b">{x.he}</text></g>; })}</svg></div>
        <div><ul className="flex flex-wrap gap-2">{il.map(chip)}</ul><h3 className="mt-5 font-serif text-xl font-bold">בחוץ לארץ</h3><ul className="mt-2 flex flex-wrap gap-2">{out.map(chip)}</ul>
          {far && <svg viewBox="-4 -4 308 308" className="cp-gl" role="img" aria-label={`הקו מ${c.he} אל ירושלים על כדור הארץ`}><circle cx={R} cy={R} r={R} fill="#17325c" /><g fill="none" stroke="#6d8fbf" strokeWidth=".8">{range(-180, 150, 30).map((x) => <path key={x} d={line(p, range(-85, 85, 5).map((y) => [x, y]))} />)}{range(-60, 60, 30).map((y) => <path key={y} d={line(p, range(-180, 180, 6).map((x) => [x, y]))} />)}</g><path d={line(p, way(c))} fill="none" stroke="#f0c65b" strokeWidth="3.5" strokeLinecap="round" /><circle cx={R} cy={R} r="6" fill="#fff" />{(() => { const [x, y, v] = p(35.235, 31.778); return v && <circle cx={x} cy={y} r="7" fill="#f0c65b" />; })()}</svg>}
          <button type="button" className="btn btn-1 mt-6" onClick={() => setOpen(false)}>סיום</button></div>
      </div></InfoDialog>}
    </>
  );
}
