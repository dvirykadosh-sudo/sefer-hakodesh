"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export interface Topic { t: string; x: string; u: string; g: string }
export default function TopicsIndex({ list }: { list: Topic[] }) {
  const [q, setQ] = useState(""), [letter, setLetter] = useState("א");
  const letters = useMemo(() => [...new Set(list.map((x) => x.t[0]))].filter((c) => /[א-ת]/.test(c)).sort(), [list]);
  const w = q.trim().split(/\s+/).filter(Boolean);
  const hits = w.length ? list.filter((x) => w.every((k) => `${x.t} ${x.x} ${x.g}`.includes(k))).slice(0, 80) : list.filter((x) => x.t[0] === letter);
  return (
    <>
      <label className="mt-8 block max-w-md">חיפוש לפי מילה או רעיון<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="סליחה, מנהיג, אורחים" className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3 text-lg" data-tq /></label>
      {!w.length && <div role="group" aria-label="אותיות" className="mt-5 flex flex-wrap gap-1">{letters.map((c) => <button key={c} type="button" aria-pressed={c === letter} onClick={() => setLetter(c)} className={`press min-h-11 min-w-11 rounded-lg border font-serif text-xl font-bold ${c === letter ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{c}</button>)}</div>}
      <p className="mt-5 text-muted" role="status">{hits.length === 80 ? "80 הערכים הראשונים" : hits.length === 1 ? "ערך אחד" : `${hits.length} ערכים`}</p>
      <ul data-topics>{hits.map((x) => <li key={x.u + x.t} className="border-b border-line py-5"><h2 className="font-serif text-2xl font-bold"><Link prefetch={false} href={x.u} className="hover:text-accent">{x.t}</Link></h2><p className="mt-1 text-lg leading-relaxed">{x.x}</p><p className="mt-1 text-muted">{x.g}</p></li>)}</ul>
    </>
  );
}
