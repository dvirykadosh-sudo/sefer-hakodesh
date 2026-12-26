"use client";

import { useState } from "react";
import { burstConfetti } from "@/components/fun/confetti";
import { make, type PoolVerse, type Q } from "@/components/school/Chidon";
import { TEAM_COLORS } from "./Score";

export interface Stop { n: string; x: number; y: number }
const NAMES = ["אריות", "נשרים", "איילים", "דובים"];
/** מבאר שבע ועד דן: תשובה נכונה מקדמת את הקבוצה לעיר הבאה */
export default function Race({ stops, map, pool, facts }: { stops: Stop[]; map: { w: number; h: number; sea: string[]; rivers: string[] }; pool: PoolVerse[]; facts: [string, string, string][] }) {
  const [n, setN] = useState(2), [at, setAt] = useState<number[] | null>(null), [qs, setQs] = useState<Q[]>([]), [i, setI] = useState(0), [pick, setPick] = useState<string | null>(null);
  const last = stops.length - 1, win = at?.findIndex((p) => p === last) ?? -1, team = i % n, q = qs[i];
  const start = () => { setQs(Array.from({ length: 10 }, () => make(pool, facts)).flat()); setAt(Array(n).fill(0)); setI(0); setPick(null); };
  const choose = (o: string) => { if (pick || !at) return; setPick(o); if (o !== q.ok) return; const next = at.map((p, k) => (k === team ? p + 1 : p)); setAt(next); if (next[team] === last) burstConfetti(innerWidth / 2, innerHeight / 3, 90); };
  return (
    <div className="race" data-race>
      <svg viewBox={`0 0 ${map.w} ${map.h}`} role="img" aria-label={at ? `מצב המשחק: ${at.map((p, k) => `${NAMES[k]} ב${stops[p].n}`).join(", ")}` : "מפת המסלול מבאר שבע ועד דן"}>
        <rect width={map.w} height={map.h} fill="#ead9b0" />{map.sea.map((s, k) => <path key={k} d={s} fill="#a9c8cd" stroke="#47686f" strokeWidth="2" />)}{map.rivers.map((s, k) => <path key={k} d={s} fill="none" stroke="#4d7f92" strokeWidth="4" />)}
        <path d={`M${stops.map((s) => `${s.x} ${s.y}`).join("L")}`} fill="none" stroke="#8a4a16" strokeWidth="6" strokeDasharray="4 12" strokeLinecap="round" strokeLinejoin="round" />
        {stops.map((s, k) => <g key={s.n}><circle cx={s.x} cy={s.y} r="13" fill={k === last ? "#d9b45f" : "#fffaf0"} stroke="#5b3c17" strokeWidth="4" /><text x={s.x + (k % 2 ? 24 : -24)} y={s.y + 8} textAnchor={k % 2 ? "start" : "end"} fontSize="25" fontWeight="700" fill="#2b1d0e" stroke="#ead9b0" strokeWidth="5" paintOrder="stroke">{s.n}</text></g>)}
        {at?.map((p, k) => <g key={k} className="race-p" style={{ transform: `translate(${stops[p].x + (k - (n - 1) / 2) * 24}px, ${stops[p].y - 12}px)` }}><path d="M0 0V-46" stroke="#2b1d0e" strokeWidth="4" /><path d="M0 -46h30l-8 11 8 11H0Z" fill={TEAM_COLORS[k]} stroke="#fff" strokeWidth="2" /></g>)}
      </svg>
      <div className="race-q">
        {!at ? <><p className="text-xl">כל קבוצה עונה בתורה. תשובה נכונה מקדמת לעיר הבאה, והראשונה שמגיעה לדן ניצחה.</p><div role="group" aria-label="כמה קבוצות" className="my-5 flex gap-3">{[2, 3, 4].map((x) => <button key={x} type="button" className="btn btn-2" aria-pressed={n === x} onClick={() => setN(x)}>{x} קבוצות</button>)}</div><button type="button" className="btn btn-1" onClick={start} data-race-start>יוצאים לדרך</button></>
          : win >= 0 ? <div role="status"><p className="font-serif text-5xl font-bold" style={{ color: "var(--text)" }}>ה{NAMES[win]} הגיעו לדן!</p><button type="button" className="btn btn-1 mt-6" onClick={start}>משחק נוסף</button></div>
          : <><p className="race-t"><i style={{ background: TEAM_COLORS[team] }} aria-hidden />תור ה{NAMES[team]}</p>{q.verse && <blockquote className="text-source mt-3">{q.verse}</blockquote>}<p className="mt-3 font-serif text-3xl font-bold">{q.ask}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">{q.opts.map((o) => <button key={o} type="button" aria-disabled={!!pick} onClick={() => choose(o)} className="race-o" data-r={pick ? (o === q.ok ? "ok" : o === pick ? "no" : undefined) : undefined}>{o}</button>)}</div>
            <div aria-live="polite" className="mt-4 min-h-24 text-xl">{pick && <><p>{pick === q.ok ? `נכון! ממשיכים ל${stops[at[team]].n}.` : `לא הפעם. התשובה: ${q.ok}.`} <span className="text-muted">{q.ref}</span></p><button type="button" className="btn btn-1 mt-3" onClick={() => { setPick(null); setI((x) => (x + 1) % qs.length); }} data-race-next>לקבוצה הבאה</button></>}</div></>}
      </div>
    </div>
  );
}
