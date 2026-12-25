"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { statsStore } from "@/lib/stats";
/** כל פרק בתנ״ך הוא אבן. פרק שהושלם הופך לזהב */
export default function Wall({ books }: { books: { en: string; he: string; n: number; part: string }[] }) {
  const st = statsStore.use(), [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const of = (b: string, c: number) => { const r = ready ? st.refs[`${b}.${c}`] : undefined; return r?.completedAt ? 2 : r?.seen.length ? 1 : 0; };
  const total = books.reduce((s, b) => s + b.n, 0), done = books.reduce((s, b) => s + Array.from({ length: b.n }, (_, i) => of(b.en, i + 1)).filter((x) => x === 2).length, 0);
  return (
    <div data-wall={done}>
      <p className="mt-6 text-2xl" role="status"><b className="font-serif text-6xl">{done}</b> מתוך {total} אבנים כבר מוזהבות.</p>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden><span className="block h-full bg-[var(--gold)]" style={{ width: `${(done / total) * 100}%` }} /></div>
      {[...new Set(books.map((b) => b.part))].map((p) => <section key={p} className="mt-12" aria-label={p}><h2 className="font-serif text-4xl font-bold">{p}</h2>
        {books.filter((b) => b.part === p).map((b) => <div key={b.en} className="mt-6"><h3 className="font-serif text-2xl font-bold">{b.he}</h3><ul className="stones mt-2">{Array.from({ length: b.n }, (_, i) => { const s = of(b.en, i + 1); return <li key={i}><Link prefetch={false} href={`/study/${b.en}.${i + 1}`} data-s={s} aria-label={`${b.he} פרק ${i + 1}${s === 2 ? ", הושלם" : s ? ", התחלתם" : ""}`}>{i + 1}</Link></li>; })}</ul></div>)}</section>)}
    </div>
  );
}
