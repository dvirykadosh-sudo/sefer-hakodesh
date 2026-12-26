"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type R = { place?: { n: string; x: string; map: string; t: string; w: number; h: number; sea: string[]; rivers: string[]; at: [number, number]; info: [string, number | null, string] | null }; person?: { n: string; fam: string; t: string } };
const seen = new Map<string, R>();

/** שם בפסוק: מפה קטנה למקום, או דרך אל האילן של האיש */
export default function NameInfo({ word }: { word: string }) {
  const [r, setR] = useState<R | undefined>(seen.get(word));
  useEffect(() => {
    let live = true;
    if (seen.has(word)) return setR(seen.get(word));
    fetch(`/api/name?w=${encodeURIComponent(word)}`).then((x) => (x.ok ? x.json() : {})).then((d: R) => { seen.set(word, d); if (live) setR(d); }).catch(() => {});
    return () => { live = false; };
  }, [word]);
  if (r?.place) {
    const p = r.place, [x, y] = p.at, s = Math.min(p.w, p.h, 420), vx = Math.max(0, Math.min(p.w - s, x - s / 2)), vy = Math.max(0, Math.min(p.h - s * 0.6, y - s * 0.3));
    return (
      <Link href={`/maps/${p.map}`} className="nm" data-name-map>
        <svg viewBox={`${vx} ${vy} ${s} ${s * 0.6}`} aria-hidden><rect x="0" y="0" width={p.w} height={p.h} fill="#ead9b0" />{p.sea.map((d) => <path key={d} d={d} fill="#9fc3cf" stroke="#4e7f90" strokeWidth="2" />)}{p.rivers.map((d) => <path key={d} d={d} fill="none" stroke="#4e7f90" strokeWidth="3" />)}<circle cx={x} cy={y} r="15" fill="none" stroke="#9a3b22" strokeWidth="4" /><circle cx={x} cy={y} r="6" fill="#9a3b22" /></svg>
        <span><b>{p.n}</b>{p.info?.[2] && ` היום: ${p.info[2]}.`} <u>במפה</u></span>
      </Link>
    );
  }
  if (r?.person) return <Link href={`/families?f=${r.person.fam}`} className="nm" data-name-tree><span><b>{r.person.n}</b> מופיע באילן ״{r.person.t}״. <u>לאילן</u></span></Link>;
  return null;
}
