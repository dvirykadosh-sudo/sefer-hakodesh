"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ART } from "@/data/kid-art";

export interface JStop { n: string; x: string; v: string; href?: string; ref?: string; k: string; h: number | null; now: string; km: number | null; at: [number, number] | null; lab: [number, number, "start" | "middle" | "end"] }
export interface JMap { id: string; t: string; way: boolean; w: number; h: number; sea: string[]; rivers: string[]; names: { t: string; x: number; y: number }[]; peaks: [number, number][]; today: { t: string; x: number; y: number }[]; stops: JStop[] }
const SIGN: Record<string, React.ReactNode> = {
  city: <path d="M-15 10V-4h6v-7h7v7h4v-11h8v11h5V10ZM-4 10V3h5v7" />, palace: <path d="M-17 10v-13h34v13ZM-17-3l17-13L17-3M-10 10V0M-3 10V0M4 10V0M11 10V0" />, tent: <path d="M-16 10 0-12 16 10ZM0-12l-4 22M0-12l5 22" />, camp: <><path d="M-18 10-8-6 2 10ZM-2 10 9-10 20 10Z" /><path d="M9-10l-2 20" /></>, well: <path d="M-12 10V-1h24V10ZM-12-1V-13M12-1V-13M-15-13h30M0-13v8" />, mount: <path d="M-20 10-6-13 1-3 7-9 20 10Z" />, altar: <path d="M-12 10V-3h24V10ZM-12-3l-2-5 6 5M12-3l2-5-6 5M0-6c-5-5-2-8 0-12 3 4 5 7 0 12Z" />, sea: <path d="M-17 4q4-5 8 0t8 0 8 0 8 0M-13 10q4-5 8 0t8 0 8 0M0 0V-15l11 11Z" />,
};
const Camel = () => <g dangerouslySetInnerHTML={{ __html: ART.camel }} />;
/** מפה מצוירת: גוללים בתחנות והשיירה מתקדמת */
export default function MapJourney({ m, legs }: { m: JMap; legs: boolean }) {
  const [i, setI] = useState(0), [now, setNow] = useState(false), list = useRef<HTMLOListElement>(null), lock = useRef(0);
  useEffect(() => { const io = new IntersectionObserver((es) => { if (Date.now() < lock.current) return; const e = es.filter((x) => x.isIntersecting).at(-1); if (e) setI(Number((e.target as HTMLElement).dataset.k)); }, { rootMargin: "-45% 0px -45% 0px" }); list.current?.querySelectorAll("li").forEach((l) => io.observe(l)); return () => io.disconnect(); }, []);
  const go = (n: number) => { const k = Math.max(0, Math.min(m.stops.length - 1, n)); lock.current = Date.now() + 900; setI(k); list.current?.children[k]?.scrollIntoView({ block: "center", behavior: "smooth" }); };
  const s = m.stops[i], way = m.stops.filter((x) => x.at), upto = m.stops.slice(0, i + 1).filter((x) => x.at), pos = [...upto].reverse()[0]?.at ?? way[0]?.at, total = m.stops.reduce((a, x) => a + (x.km ?? 0), 0), prev = upto.at(-2)?.at, flip = !!(pos && prev && pos[0] > prev[0]);
  const line = (l: JStop[]) => `M${l.map((x) => x.at!.join(" ")).join("L")}`;
  return (
    <div className="mj" data-journey={m.id} data-tall={m.h > m.w || undefined}>
      <div className="mj-map"><div className="mj-in" dir="ltr" tabIndex={0} role="region" aria-label={`המפה של ${m.t}`}>
        <svg viewBox={`0 0 ${m.w} ${m.h}`} role="group" aria-label={`מפה: ${m.t}`}>
          <defs><filter id={`rough-${m.id}`} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence baseFrequency=".035" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="5" /></filter><pattern id={`wave-${m.id}`} width="46" height="24" patternUnits="userSpaceOnUse"><path d="M3 9q5-6 10 0t10 0M26 20q5-6 10 0t10 0" fill="none" stroke="#5f8ba6" strokeWidth="1.3" opacity=".6" /></pattern><radialGradient id={`edge-${m.id}`} r=".75"><stop offset=".62" stopColor="#8a5a22" stopOpacity="0" /><stop offset="1" stopColor="#6d4317" stopOpacity=".42" /></radialGradient></defs>
          <rect width={m.w} height={m.h} fill="#ead9b0" />
          <g filter={`url(#rough-${m.id})`}>{m.sea.map((p, k) => <g key={k}><path d={p} fill="#b6cfd0" stroke="#5c7f86" strokeWidth="7" strokeOpacity=".28" /><path d={p} fill="#a9c8cd" stroke="#47686f" strokeWidth="2" /><path d={p} fill={`url(#wave-${m.id})`} /></g>)}{m.rivers.map((p, k) => <path key={k} d={p} fill="none" stroke="#4d7f92" strokeWidth="3" />)}
            {m.peaks.map(([x, y], k) => <g key={k} transform={`translate(${x} ${y}) scale(${k % 2 ? 1 : 1.25})`}><path d="M-22 9-7-15 1-4 7-10 22 9Z" fill="#d3b980" stroke="#7d5a2b" strokeWidth="1.8" strokeLinejoin="round" /><path d="M-7-15-4 0M-3-10l6 14M7-10l3 10M11-5l5 9" stroke="#7d5a2b" strokeWidth="1.1" fill="none" /></g>)}</g>
          {m.names.map((n) => <text key={n.t} x={n.x} y={n.y} className="map-name">{n.t}</text>)}
          {now && m.today.map((t) => <g key={t.t} opacity=".85"><rect x={t.x - 4} y={t.y - 4} width="8" height="8" fill="#23506e" /><text x={t.x} y={t.y - 9} textAnchor="middle" className="mj-now">{t.t}</text></g>)}
          {m.way && <><path d={line(way)} className="mj-way" />{upto.length > 1 && <path d={line(upto)} className="mj-done" pathLength={1} />}</>}
          {m.stops.map((x, k) => x.at && <g key={k} role="button" tabIndex={0} aria-label={`${k + 1}. ${x.n}`} aria-pressed={k === i} className="mj-stop" data-on={k === i || undefined} onClick={() => go(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(k); } }}><g transform={`translate(${x.at.join(" ")})`}><circle r="22" fill="#f6ecd2" fillOpacity=".78" /><g className="mj-sign">{SIGN[x.k] ?? SIGN.city}</g></g><text x={x.lab[0]} y={x.lab[1]} textAnchor={x.lab[2]} direction="ltr" className="map-label">{x.n}</text></g>)}
          {m.way && pos && <g className="mj-car" style={{ transform: `translate(${pos[0]}px,${pos[1]}px)` }} aria-hidden>{[0, 1, 2].map((k) => <g key={k} transform={`translate(${(flip ? -1 : 1) * k * 26} ${-34 - (k % 2) * 3}) scale(${flip ? -0.34 : 0.34} .34) translate(-50 -50)`}><g className="mj-step" style={{ animationDelay: `${k * 140}ms` }}><Camel /></g></g>)}</g>}
          <g transform={`translate(${m.w - 62} ${m.h - 66})`} aria-hidden><circle r="40" fill="#f3e6c4" stroke="#7d5a2b" strokeWidth="1.6" />{[0, 90, 180, 270].map((a) => <path key={a} d="M0-44 7-7 0 0-7-7Z" transform={`rotate(${a})`} fill={a ? "#c9a45a" : "#9a3b22"} stroke="#5f3f18" />)}<text y="-48" textAnchor="middle" className="mj-now">צפון</text></g>
          <rect width={m.w} height={m.h} fill={`url(#edge-${m.id})`} pointerEvents="none" /><rect x="7" y="7" width={m.w - 14} height={m.h - 14} fill="none" stroke="#7d5a2b" strokeWidth="2.500" pointerEvents="none" /><rect x="13" y="13" width={m.w - 26} height={m.h - 26} fill="none" stroke="#7d5a2b" pointerEvents="none" />
        </svg></div>
        <div className="mj-bar no-print"><button type="button" disabled={!i} onClick={() => go(i - 1)}>הקודם</button><span role="status"><b>{s.n}</b> {i + 1} מתוך {m.stops.length}</span><button type="button" disabled={i === m.stops.length - 1} onClick={() => go(i + 1)}>הבא</button><button type="button" aria-pressed={now} onClick={() => setNow(!now)}>הארץ של היום</button></div>
      </div>
      <div><ol ref={list} className="mj-list">{m.stops.map((x, k) => <li key={k} id={`p${k + 1}`} data-k={k} data-on={k === i || undefined}><h2><svg viewBox="-24 -22 48 38" aria-hidden className="mj-sign">{SIGN[x.k] ?? SIGN.city}</svg>{x.n}</h2><p>{x.x}</p>{x.v && <blockquote>{x.v}</blockquote>}{x.href && <Link href={x.href} prefetch={false}>{x.ref}</Link>}
        <dl>{legs && x.km !== null && <div><dt>מהתחנה הקודמת</dt><dd>כ־{x.km} ק״מ, {x.km < 25 ? "עד יום הליכה" : `כ־${Math.round(x.km / 30)} ימי הליכה`}</dd></div>}{x.h !== null && <div><dt>גובה</dt><dd>{x.h < 0 ? `כ־${-x.h} מ׳ מתחת לפני הים` : `כ־${x.h} מ׳`}</dd></div>}<div><dt>היום</dt><dd>{x.now}</dd></div></dl></li>)}</ol>
        {legs && total > 0 && <p className="mj-sum">כל הדרך, בקו ישר בין התחנות: כ־{Math.round(total / 10) * 10} ק״מ, בערך {Math.round(total / 30)} ימי הליכה לפי 30 ק״מ ליום. הדרך בפועל ארוכה יותר.</p>}</div>
    </div>
  );
}
