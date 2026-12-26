"use client";

import Link from "next/link";
import { useState } from "react";

interface Row { h: string; t: string; x: string; s: string }
/** רשימת השערים לפי קבוצה, עם סינון תוך כדי הקלדה */
export default function GateList({ groups }: { groups: { k: string; l: Row[] }[] }) {
  const [q, setQ] = useState("");
  const f = q.trim(), shown = groups.map((g) => ({ ...g, l: f ? g.l.filter((r) => `${r.t} ${r.x} ${g.k}`.includes(f)) : g.l })).filter((g) => g.l.length);
  return (
    <>
      <label className="mt-8 block max-w-md"><span className="text-muted">חיפוש שער</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="למשל: כעס, מוקצה, רש״י" className="mt-1 min-h-12 w-full rounded-lg border border-line bg-surface px-4 text-lg" data-gate-search /></label>
      {!f && <nav aria-label="קבוצות" className="mt-5 flex flex-wrap gap-x-6">{groups.map((g) => <a key={g.k} href={`#${g.k}`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{g.k}</a>)}</nav>}
      <p role="status" className="sr-only">{f ? `${shown.reduce((a, g) => a + g.l.length, 0)} שערים` : ""}</p>
      {shown.map((g) => (
        <section key={g.k} id={g.k} className="mt-14 scroll-mt-24" aria-label={g.k}>
          <h2 className="font-serif text-4xl font-bold">{g.k}</h2>
          <ul className="mt-5 grid items-start gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {g.l.map((r) => (
              <li key={r.h}><Link href={r.h} className="group block">
                {r.s ? <img src={`/scenes/${r.s}-s.webp`} alt="" width={800} height={450} loading="lazy" className="aspect-[21/9] w-full rounded-lg object-cover transition duration-500 group-hover:brightness-110" /> : <span className="block border-t-2 border-gold" aria-hidden />}
                <b className="mt-3 block font-serif text-2xl group-hover:text-accent">{r.t}</b><span className="mt-1 block text-muted">{r.x}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      ))}
      {f && !shown.length && <p className="mt-10 text-lg">לא נמצא שער כזה. <Link href={`/ask?q=${encodeURIComponent(f)}`} className="text-accent underline underline-offset-4">לשאול את האתר</Link></p>}
    </>
  );
}
