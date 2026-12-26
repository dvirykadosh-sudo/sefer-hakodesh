"use client";

import Link from "next/link";
import { useState } from "react";
import { ISLES, place, SEAS, SIZE, WORKS } from "@/data/works-map";

const ERAS: [string, number, number][] = [["הכול", 0, 21], ["חז״ל", 0, 3], ["גאונים וראשונים", 3, 12], ["אחרונים", 12, 21]];
/** מסע הספרים: איפה נכתב כל חיבור */
export default function WorksMap() {
  const [e, setE] = useState(0), [i, setI] = useState(4), [, a, b] = ERAS[e], w = WORKS[i];
  return (
    <div data-works>
      <div className="so-v">{ERAS.map((x, k) => <button key={x[0]} type="button" aria-pressed={k === e} onClick={() => { setE(k); setI(x[1]); }}>{x[0]}</button>)}</div>
      <div className="mj-in mt-4" dir="ltr" tabIndex={0} role="region" aria-label="מפת הספרים"><svg viewBox={`0 0 ${SIZE[0]} ${SIZE[1]}`} className="wm" role="group" aria-label="אירופה, צפון אפריקה והמזרח"><rect width={SIZE[0]} height={SIZE[1]} fill="#ead9b0" />{SEAS.map((s, k) => <path key={k} d={s} fill="#a9c8cd" stroke="#47686f" strokeWidth="2" strokeLinejoin="round" />)}{ISLES.map((s, k) => <path key={k} d={s} fill="#ead9b0" stroke="#47686f" strokeWidth="2" strokeLinejoin="round" />)}
        <path d={`M${WORKS.slice(a, i + 1).map((x) => place(x[3], x[4]).join(" ")).join("L")}`} fill="none" stroke="#9a3b22" strokeWidth="2.5" strokeDasharray="3 8" strokeLinecap="round" />
        {WORKS.map((x, k) => { if (k < a || k >= b) return null; const [px, py] = place(x[3], x[4]); return <g key={x[0]} role="button" tabIndex={0} aria-label={`${x[0]}, ${x[2]}`} aria-pressed={k === i} className="mj-stop" onClick={() => setI(k)} onKeyDown={(v) => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); setI(k); } }}><g transform={`translate(${px} ${py}) scale(${k === i ? 1.5 : 1})`}><path d="M-9-11H8q3 0 3 3V11H-7q-3 0-3-3Z" fill={k === i ? "#9a3b22" : "#6b4316"} stroke="#f6ecd2" strokeWidth="2" /><path d="M-6 8H10M-4-6H6" stroke="#f3cf62" strokeWidth="1.6" /></g>{k === i && <text x={px} y={py - 24} textAnchor="middle" className="map-label">{x[0]}</text>}</g>; })}</svg></div>
      <div className="mt-4 flex flex-wrap items-center gap-4"><button type="button" className="press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg" onClick={() => setI(i + 1 < b ? i + 1 : a)}>הספר הבא</button><p role="status" className="text-xl"><b className="font-serif text-2xl">{w[0]}</b>. {w[2]}, {w[1]}. {w[5] && <Link href={w[5]} className="text-accent underline underline-offset-4">לספר</Link>}</p></div>
      <ol className="mt-8 grid gap-x-8 sm:grid-cols-2">{WORKS.slice(a, b).map((x, k) => <li key={x[0]} className="flex justify-between gap-4 border-b border-line py-2 text-lg"><button type="button" className="min-h-11 text-start font-semibold hover:text-accent" onClick={() => setI(a + k)}>{x[0]}</button><span className="text-muted">{x[2]}, {x[1]}</span></li>)}</ol>
    </div>
  );
}
