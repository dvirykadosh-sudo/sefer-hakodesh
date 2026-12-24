"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { synonymsOf } from "@/data/thesaurus";

/** רעיון של יום יום והמילים שמופיעות עליו בערכים */
const IDEAS: Record<string, string[]> = {
  קושי: ["קשה", "צרה", "צער", "חורבן", "גלות"], אמונה: ["אמונ", "בטח", "תקווה", "הבטח"], סליחה: ["סלח", "חרט", "תשובה", "מחיל", "פיוס"], פחד: ["פחד", "ירא", "אומץ", "אל תירא"], פרנסה: ["פרנס", "עבודה", "ממון", "לחם", "שכר"],
  מנהיגות: ["מנהיג", "מלך", "שופט", "הנהיג"], משפחה: ["אח", "הורים", "בנים", "אם ", "אב "], שלום: ["שלום", "מחלוקת", "פשרה"], נתינה: ["צדקה", "חסד", "אורחים", "עני"], הודיה: ["תודה", "מודה", "הודי", "ברכה"],
};
const near = (w: string) => [...new Set([w, ...(IDEAS[w] ?? []), ...synonymsOf(w)])];

export interface Topic { t: string; x: string; u: string; g: string }
export default function TopicsIndex({ list }: { list: Topic[] }) {
  const [q, setQ] = useState(""), [letter, setLetter] = useState("א");
  const letters = useMemo(() => [...new Set(list.map((x) => x.t[0]))].filter((c) => /[א-ת]/.test(c)).sort(), [list]);
  const w = q.trim().split(/\s+/).filter(Boolean);
  const hits = w.length ? list.filter((x) => w.every((k) => near(k).some((n) => `${x.t} ${x.x} ${x.g}`.includes(n)))).slice(0, 80) : list.filter((x) => x.t[0] === letter);
  return (
    <>
      <label className="mt-8 block max-w-md">חיפוש לפי מילה או רעיון<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="סליחה, מנהיג, אורחים" className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3 text-lg" data-tq /></label>
      {!w.length && <p className="mt-3 flex flex-wrap items-center gap-x-5"><span className="text-muted">רעיונות:</span>{Object.keys(IDEAS).map((k) => <button key={k} type="button" onClick={() => setQ(k)} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{k}</button>)}</p>}
      {!w.length && <div role="group" aria-label="אותיות" className="mt-5 flex flex-wrap gap-1">{letters.map((c) => <button key={c} type="button" aria-pressed={c === letter} onClick={() => setLetter(c)} className={`press min-h-11 min-w-11 rounded-lg border font-serif text-xl font-bold ${c === letter ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{c}</button>)}</div>}
      <p className="mt-5 text-muted" role="status">{hits.length === 80 ? "80 הערכים הראשונים" : hits.length === 1 ? "ערך אחד" : `${hits.length} ערכים`}</p>
      <ul data-topics>{hits.map((x) => <li key={x.u + x.t} className="border-b border-line py-5"><h2 className="font-serif text-2xl font-bold"><Link prefetch={false} href={x.u} className="hover:text-accent">{x.t}</Link></h2><p className="mt-1 text-lg leading-relaxed">{x.x}</p><p className="mt-1 text-muted">{x.g}</p></li>)}</ul>
    </>
  );
}
