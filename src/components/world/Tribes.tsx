"use client";

import Link from "next/link";
import { useState } from "react";
import { ART } from "@/data/kid-art";
import { STONES } from "@/components/play/games";

const A = (k: string) => <g dangerouslySetInnerHTML={{ __html: ART[k] }} />;
const S = { stroke: "#2b1d0e", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const SIGNS: Record<string, React.ReactNode> = {
  "ראובן": A("flower"), "שמעון": A("house"), "לוי": A("breastplate"), "יהודה": A("lion"), "יששכר": <><g transform="translate(-2 6) scale(.62)">{A("sun")}</g><g transform="translate(42 32) scale(.6)">{A("moon")}</g></>, "גד": A("tent"), "אשר": A("tree"), "יוסף": A("cow"),
  "זבולון": <g {...S}><path d="M12 64h76q-8 22-24 22H34Q18 86 12 64Z" fill="#9a6a34" /><path d="M48 60V12M52 16q28 14 28 40H52ZM44 22Q22 34 20 56h24Z" fill="#fffdf6" /></g>,
  "דן": <g {...S} fill="none"><path d="M14 78q18 12 28 0t26 0 20-12-14-20-26-6-22-12 6-20 26-4" strokeWidth="13" /><path d="M14 78q18 12 28 0t26 0 20-12-14-20-26-6-22-12 6-20 26-4" stroke="#6f9a4d" strokeWidth="8" /><circle cx="60" cy="4" r="0" /><path d="M58 24l12-2M70 22l5-4M70 22l5 3" stroke="#a02a1a" strokeWidth="2.5" /></g>,
  "נפתלי": <g {...S} fill="#c98f55"><path d="M22 50q22-10 42-4l10-20q10-2 12 8l-8 6-4 22q-4 6-8 6l2 24h-6l-6-24H38l-6 24h-6l2-26q-8-4-6-16Z" /><path d="M76 26q-6-12 0-18M82 26q2-12 10-16" fill="none" /><path d="M22 50l-6-6" /></g>,
  "בנימין": <g {...S} fill="#8d8f96"><path d="M14 44q26-8 46 0l12-16 4-10 5 9 8 5 5 8-14 6q-4 14-14 18l2 24h-7l-6-22H38l-6 22h-7l1-26q-8-6-6-14L8 34Z" /><circle cx="79" cy="33" r="1.8" fill="#2b1d0e" /></g>,
};
export interface Area { he: string; path: string }
/** השבטים: דגל, סמל ונחלה */
export default function Tribes({ areas, w, h, sea, rivers, bless }: { areas: Area[]; w: number; h: number; sea: string[]; rivers: string[]; bless: Record<string, { v: string; href: string; ref: string }> }) {
  const [t, setT] = useState("יהודה"), x = STONES.find((s) => s.t === t)!, mine = (a: string) => a === t || (t === "יוסף" && /אפרים|מנשה/.test(a)), solid = (c: string) => /#[0-9a-f]{6}/i.exec(c)?.[0] ?? "#888", b = bless[t];
  return (
    <div data-tribes>
      <ul className="tr-fl">{STONES.map((s) => <li key={s.t}><button type="button" aria-pressed={t === s.t} onClick={() => setT(s.t)}><span className="tr-pole" aria-hidden /><span className="tr-cl" style={{ background: s.c }}><svg viewBox="0 0 100 100" aria-hidden>{SIGNS[s.t]}</svg></span><b>{s.t}</b></button></li>)}</ul>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div dir="ltr"><svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-xl" role="img" aria-label={`מפת הנחלות. ${t} מודגש`}><rect width={w} height={h} fill="#ead9b0" />{sea.map((s, i) => <path key={i} d={s} fill="#a9c8cd" stroke="#47686f" strokeWidth="2" />)}{areas.map((a) => { const c = solid(STONES.find((s) => s.t === a.he)?.c ?? STONES[10].c), on = mine(a.he), n = a.path.match(/-?[\d.]+/g)!.map(Number), cx = n.filter((_, i) => i % 2 === 0), cy = n.filter((_, i) => i % 2); return <g key={a.he}><path d={a.path} fill={c} fillOpacity={on ? 0.85 : 0.3} stroke="#5b3c17" strokeWidth={on ? 4 : 1.6} strokeLinejoin="round" /><text x={cx.reduce((p, q) => p + q, 0) / cx.length} y={cy.reduce((p, q) => p + q, 0) / cy.length + 6} textAnchor="middle" direction="ltr" className="map-label">{a.he}</text></g>; })}{rivers.map((s, i) => <path key={i} d={s} fill="none" stroke="#4d7f92" strokeWidth="3" />)}</svg></div>
        <div aria-live="polite"><h2 className="font-serif text-6xl font-bold">{t}</h2>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-xl"><dt className="text-muted">אבן</dt><dd className="font-serif font-bold">{x.s}</dd><dt className="text-muted">צבע הדגל</dt><dd>{x.col}</dd><dt className="text-muted">על הדגל</dt><dd>{x.sign}</dd><dt className="text-muted">נחלה</dt><dd>{t === "לוי" ? "אין לו נחלה. ״ה׳ הוא נחלתו״, והלויים יושבים בארבעים ושמונה ערים." : t === "יוסף" ? "שני שבטים: אפרים, ומנשה משני עברי הירדן" : t === "שמעון" ? "בתוך נחלת יהודה" : t === "דן" ? "בשפלה, וחלק מהשבט עבר לצפון" : /ראובן|גד/.test(t) ? "ממזרח לירדן" : "ממערב לירדן"}</dd></dl>
          {b && <blockquote className="mt-6 border-s-4 border-gold ps-4 font-serif text-2xl leading-loose">{b.v}<br /><Link href={b.href} className="font-sans text-base text-accent underline underline-offset-4">ברכת יעקב, {b.ref}</Link></blockquote>}</div>
      </div>
    </div>
  );
}
