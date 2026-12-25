"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { copyText } from "@/lib/toast";
import { splitPsalms } from "@/lib/split-psalms";
import { hebNumeral } from "@/lib/story-labels";

export default function PsalmShare({ len }: { len: number[] }) {
  const [raw, setRaw] = useState(""), [why, setWhy] = useState(""), names = raw.split("\n").map((x) => x.trim().slice(0, 40)).filter(Boolean).slice(0, 150);
  const parts = useMemo(() => (names.length > 1 ? splitPsalms(len, names.length) : []), [len, names.length]);
  const href = ([a, b]: [number, number]) => `/tehillim/read?from=${a}&to=${b}`, he = ([a, b]: [number, number]) => (a === b ? `מזמור ${hebNumeral(a)}` : `${hebNumeral(a)} עד ${hebNumeral(b)}`);
  const text = () => [`מסיימים תהילים יחד${why.trim() ? `, ${why.trim()}` : ""}`, ...parts.map((p, i) => `${names[i]}: ${he(p)}\n${location.origin}${href(p)}`)].join("\n\n");
  return (
    <div className="mt-8" data-psalm-share>
      <label className="block text-lg">שמות המשתתפים, שורה לכל אחד<textarea rows={7} maxLength={6000} value={raw} onChange={(e) => setRaw(e.target.value)} className="mt-1 block w-full max-w-xl rounded-lg border border-line bg-surface px-3 py-2 text-lg" /></label>
      <label className="mt-4 block text-lg">לזכות או לזכר, אם רוצים<input value={why} maxLength={80} onChange={(e) => setWhy(e.target.value)} placeholder="לרפואת…" className="mt-1 block min-h-12 w-full max-w-xl rounded-lg border border-line bg-surface px-3" /></label>
      {parts.length > 0 ? <><button type="button" className="press mt-6 min-h-12 rounded-lg bg-accent px-8 text-lg font-bold text-bg" onClick={() => void copyText(text(), "הרשימה הועתקה. אפשר להדביק בקבוצה")}>העתקת הרשימה לקבוצה</button>
        <ul className="mt-6 divide-y divide-line">{parts.map((p, i) => <li key={i} className="flex flex-wrap items-center justify-between gap-x-6 py-3"><b className="font-serif text-2xl">{names[i]}</b><Link href={href(p)} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{he(p)}</Link></li>)}</ul></> : <p className="mt-6 text-lg text-muted">כתבו לפחות שני שמות, והחלוקה תופיע כאן.</p>}
    </div>
  );
}
