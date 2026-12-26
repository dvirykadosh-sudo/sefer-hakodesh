"use client";

import Link from "next/link";
import { useState } from "react";

export interface Sized { he: string; href: string; min: number; units: string; color: string }
const hours = (m: number) => (m < 60 ? `${m} דקות` : m < 120 ? "כשעה" : `כ־${Math.round(m / 60)} שעות`);
/** השוואת אורך: ספרים מונחים זה על זה, ועובי כל אחד לפי אורכו */
export default function BookSizes({ all }: { all: Sized[] }) {
  const [on, setOn] = useState(["בראשית", "רות", "ברכות", "תהילים", "מסילת ישרים"]), [q, setQ] = useState("");
  const list = on.map((h) => all.find((b) => b.he === h)).filter((b): b is Sized => !!b).sort((a, b) => a.min - b.min), max = Math.max(1, ...list.map((b) => b.min));
  const add = () => { const t = q.trim(), b = all.find((x) => x.he === t) ?? all.find((x) => t && x.he.includes(t)); if (b) { setOn((l) => [...new Set([...l, b.he])].slice(-8)); setQ(""); } };
  return (
    <div data-book-sizes={list.length}>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}><input list="bz" value={q} onChange={(e) => setQ(e.target.value)} aria-label="ספר להוספה" placeholder="להוסיף ספר להשוואה" className="min-h-12 min-w-0 flex-1 rounded-lg border border-line bg-surface px-4 text-lg sm:max-w-sm" /><datalist id="bz">{all.map((b) => <option key={b.href} value={b.he} />)}</datalist><button type="submit" className="press min-h-12 rounded-lg bg-accent px-6 font-bold text-bg">הוספה</button></form>
      <ul className="bz">{list.map((b) => <li key={b.href}><Link href={b.href} style={{ height: `${Math.max(1.7, (b.min / max) * 15).toFixed(2)}rem`, background: `linear-gradient(90deg, rgb(0 0 0 / .45), transparent 6% 93%, rgb(0 0 0 / .4)), ${b.color}` }}><b>{b.he}</b></Link><span>{b.units}, {hours(b.min)}</span><button type="button" aria-label={`להסיר את ${b.he}`} onClick={() => setOn((l) => l.filter((x) => x !== b.he))}>×</button></li>)}</ul>
      <p className="mt-4 text-muted">הזמן הוא הערכה, לפי מספר הפרקים או העמודים וקצב קריאה רגוע.</p>
    </div>
  );
}
