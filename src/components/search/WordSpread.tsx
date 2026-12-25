"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Map = { total: number; books?: { he: string; n: number }[] };
/** איפה המילה מופיעה בתנ״ך, ספר אחר ספר. רק לחיפוש של מילה אחת */
export default function WordSpread({ q }: { q: string }) {
  const word = q.trim(), one = /^[א-ת֑-ׇ"׳״]{2,20}$/.test(word), [got, setGot] = useState<{ q: string; m: Map } | null>(null);
  useEffect(() => {
    if (!one) return;
    const c = new AbortController();
    fetch(`/api/pesukim?m=map&q=${encodeURIComponent(word)}`, { signal: c.signal }).then((r) => (r.ok ? r.json() : null)).then((m: Map | null) => m && setGot({ q: word, m }), () => {});
    return () => c.abort();
  }, [word, one]);
  const m = got?.q === word ? got.m : null;
  if (!one || !m?.total || !m.books) return null;
  const max = Math.max(...m.books.map((b) => b.n)), top = [...m.books].sort((a, b) => b.n - a.n)[0];
  return (
    <section className="mb-6" aria-label={`המילה ${word} בתנ״ך`} data-word-spread>
      <p className="font-serif text-2xl font-bold">{word}: {m.total.toLocaleString("he-IL")} פעמים בתנ״ך</p>
      <p className="text-muted">הכי הרבה ב{top.he}, {top.n}. <Link href={`/pesukim?m=map&q=${encodeURIComponent(word)}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">כל הפסוקים</Link></p>
      <div className="ws-bars" aria-hidden>{m.books.map((b) => <span key={b.he} title={`${b.he}: ${b.n}`} style={{ height: b.n ? `${Math.max(6, (b.n / max) * 100)}%` : "2px" }} data-zero={b.n ? undefined : ""} />)}</div>
      <div className="flex justify-between text-sm text-muted" aria-hidden><span>בראשית</span><span>דברי הימים ב</span></div>
    </section>
  );
}
