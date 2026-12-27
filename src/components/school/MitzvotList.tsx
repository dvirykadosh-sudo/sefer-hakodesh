"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { mitzvaArt } from "@/data/atlas-art";
import { createLocalStore } from "@/lib/local-store";
import { kindHe, type Mitzva } from "@/lib/mitzvot";
import { hebNumeral } from "@/lib/story-labels";

const BOOKS: [string, string][] = [["Genesis", "בראשית"], ["Exodus", "שמות"], ["Leviticus", "ויקרא"], ["Numbers", "במדבר"], ["Deuteronomy", "דברים"]];
const he = (b: string) => BOOKS.find((x) => x[0] === b)?.[1] ?? b;
const STEP = 40;
const learned = createLocalStore<string[]>("sefer:mitzvot", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string") : []));

export default function MitzvotList({ list }: { list: Mitzva[] }) {
  const known = learned.use();
  const [q, setQ] = useState(""), [kind, setKind] = useState(""), [book, setBook] = useState(""), [max, setMax] = useState(STEP);
  const hits = useMemo(() => {
    const words = q.trim().split(/\s+/).filter(Boolean);
    return list.filter((m) => (!kind || m.k === kind) && (!book || m.b === book) && words.every((w) => m.t.includes(w) || String(m.n) === w));
  }, [list, q, kind, book]);
  const box = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3";
  return (
    <section className="mt-12" aria-labelledby="m-all">
      <h2 id="m-all" className="font-serif text-3xl font-bold sm:text-4xl">כל המצוות</h2>
      <div className="no-print mt-5 grid gap-4 sm:grid-cols-3">
        <label>חיפוש במילה או במספר<input type="search" className={box} value={q} onChange={(e) => { setQ(e.target.value); setMax(STEP); }} data-mq /></label>
        <label>סוג<select className={box} value={kind} onChange={(e) => { setKind(e.target.value); setMax(STEP); }}><option value="">הכול</option><option value="p">מצוות עשה</option><option value="n">מצוות לא תעשה</option></select></label>
        <label>חומש<select className={box} value={book} onChange={(e) => { setBook(e.target.value); setMax(STEP); }}><option value="">הכול</option>{BOOKS.map(([b, h]) => <option key={b} value={b}>{h}</option>)}</select></label>
      </div>
      <p className="mt-4 text-muted" role="status">{hits.length === 1 ? "מצווה אחת" : `${hits.length} מצוות`}</p>
      <p className="no-print mt-1 text-lg" data-known>למדתם {known.length} מתוך {list.length} מצוות.</p>
      <ul className="mt-2" data-mitzvot>
        {hits.slice(0, max).map((m) => (
          <li key={m.k + m.n} className="mz-r break-inside-avoid border-b border-line py-5"><svg viewBox="0 0 100 100" className="k-art" aria-hidden dangerouslySetInnerHTML={{ __html: mitzvaArt(m.t) }} /><div>
            <p className="text-accent">{kindHe(m)} {hebNumeral(m.n)}</p>
            <p className="mt-1 font-serif text-xl leading-relaxed">{m.t}</p>
            {m.b && <Link href={`/study/${m.b}.${m.c}.${m.v}`} prefetch={false} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{he(m.b)} {hebNumeral(m.c!)}, {hebNumeral(m.v!)}</Link>}
            <label className="no-print flex min-h-11 w-fit cursor-pointer items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={known.includes(m.k + m.n)} onChange={() => learned.set((l) => (l.includes(m.k + m.n) ? l.filter((x) => x !== m.k + m.n) : [...l, m.k + m.n]))} /> למדתי {kindHe(m)} {hebNumeral(m.n)}</label></div>
          </li>
        ))}
      </ul>
      {hits.length > max && <button type="button" onClick={() => setMax(max + STEP * 2)} className="press no-print mt-6 inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent">עוד מצוות</button>}
    </section>
  );
}
