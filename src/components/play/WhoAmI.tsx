"use client";

import Link from "next/link";
import { useState } from "react";
import { shuffle } from "@/lib/puzzles";

interface W { n: string; c: [string, string, string]; ref: string; he: string; x: string }
const B = "press min-h-14 rounded-lg border border-line bg-surface px-5 text-xl hover:border-accent", M = "press min-h-14 rounded-lg bg-accent px-8 text-xl font-bold text-bg";
export default function WhoAmI({ list }: { list: W[] }) {
  const [order, setOrder] = useState<W[]>([]), [i, setI] = useState(0), [hint, setHint] = useState(1), [wrong, setWrong] = useState<string[]>([]), [ok, setOk] = useState(false), [pts, setPts] = useState(0), [opts, setOpts] = useState<string[]>([]);
  const deal = (l: W[], k: number) => { setI(k); setHint(1); setWrong([]); setOk(false); setOpts(shuffle([l[k].n, ...shuffle(list.filter((x) => x.n !== l[k].n), Math.random).slice(0, 3).map((x) => x.n)], Math.random)); };
  const start = () => { const l = shuffle(list, Math.random).slice(0, 8); setOrder(l); setPts(0); deal(l, 0); };
  if (!order.length) return <button type="button" className={`${M} mt-8`} onClick={start}>מתחילים</button>;
  if (i < 0) return <div className="mt-10" role="status" data-who-end><p className="font-serif text-6xl font-bold">{pts} מתוך 24</p><p className="mt-3 text-xl text-muted">שלוש נקודות למי שזיהה ברמז הראשון.</p><button type="button" className={`${M} mt-6`} onClick={start}>עוד סיבוב</button></div>;
  const w = order[i], pick = (n: string) => { if (n === w.n) { setOk(true); setPts((p) => p + Math.max(0, 4 - hint - wrong.length)); } else { setWrong((l) => [...l, n]); setHint((h) => Math.min(3, h + 1)); } };
  return (
    <div className="mt-8" data-who={w.n}>
      <p className="text-lg text-muted">דמות {i + 1} מתוך {order.length}, {pts} נקודות</p>
      <ol className="mt-4 min-h-52" aria-live="polite">{w.c.slice(0, ok ? 3 : hint).map((c) => <li key={c} className="border-b border-line py-4 font-serif text-3xl leading-snug">{c}</li>)}</ol>
      {!ok ? <><div className="mt-6 grid gap-3 sm:grid-cols-2">{opts.map((n) => <button key={n} type="button" disabled={wrong.includes(n)} className={`${B} disabled:line-through disabled:opacity-60`} onClick={() => pick(n)}>{n}</button>)}</div>
        <p role="status" className="mt-4 min-h-7 text-lg">{wrong.length > 0 && "לא הפעם. הנה עוד רמז, אם נשאר."}</p>{hint < 3 && <button type="button" className={B} onClick={() => setHint(hint + 1)}>עוד רמז</button>}</>
        : <div className="mt-6"><p role="status" className="font-serif text-5xl font-bold text-gold">{w.n}</p><p className="mt-4 font-serif text-2xl leading-loose">{w.x}</p><p><Link href={`/study/${w.ref}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{w.he}</Link></p><button type="button" autoFocus className={`${M} mt-4`} onClick={() => (i + 1 < order.length ? deal(order, i + 1) : setI(-1))}>{i + 1 < order.length ? "הדמות הבאה" : "לסיכום"}</button></div>}
    </div>
  );
}
