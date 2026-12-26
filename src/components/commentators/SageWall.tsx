"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

export interface WallItem { slug: string; he: string; century: number | null; land: string; years: string; book: ReactNode }
const CENT = (c: number | null) => (c === null ? "בלי שנים ידועות" : c <= 5 ? "ימי התנאים והאמוראים" : c <= 10 ? "ימי הגאונים" : `המאה ה־${c}`);
const KEY = (c: number | null) => (c === null ? 99 : c <= 5 ? 0 : c <= 10 ? 6 : c);

/** קיר המפרשים: לפי מאות או לפי ארצות */
export default function SageWall({ items }: { items: WallItem[] }) {
  const [by, setBy] = useState<"c" | "l">("c");
  const m = new Map<string, WallItem[]>();
  const order = [...items].sort((a, b) => KEY(a.century) - KEY(b.century));
  for (const x of order) { const k = by === "c" ? CENT(x.century) : x.land; m.set(k, [...(m.get(k) ?? []), x]); }
  return (
    <section className="sw" aria-labelledby="sw-h" data-sage-wall>
      <div className="sw-t"><h2 id="sw-h">קיר המפרשים</h2>
        <div role="group" aria-label="סידור הקיר" className="lvl-s">
          {([["c", "לפי מאות"], ["l", "לפי ארצות"]] as const).map(([k, t]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)}>{t}</button>)}
        </div>
      </div>
      <div className="sw-g">
        {[...m].map(([k, l]) => (
          <div key={k} className="sw-b"><h3>{k}</h3><ul>{l.map((x) => <li key={x.slug}><Link href={`/commentators/${encodeURIComponent(x.slug)}`}>{x.book}<b>{x.he}</b>{x.years && <small>{x.years}</small>}</Link></li>)}</ul></div>
        ))}
      </div>
    </section>
  );
}
