"use client";
import { useId, useState, type ReactNode } from "react";
import { countOf } from "@/lib/count";
/** שדה סינון מעל רשימה שכבר מוכנה מהשרת */
export default function FilterList({ label, items, className = "", unit }: { label: string; unit: string; className?: string; items: { k: string; s: string; el: ReactNode }[] }) {
  const id = useId(), [q, setQ] = useState(""), t = q.replace(/[\u0591-\u05c7]/g, "").trim(), l = t ? items.filter((x) => x.s.includes(t)) : items;
  return <>
    <label htmlFor={id} className="no-print mt-8 block text-lg">{label}<input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 block min-h-12 w-full max-w-md rounded-lg border border-line bg-surface px-4 text-lg" /></label>
    <p className="no-print mt-2 text-muted" role="status">{t ? (l.length ? countOf(l.length, unit) : "לא נמצא. נסו מילה קצרה יותר.") : ""}</p>
    <ul className={className} data-filter-list>{l.map((x) => <li key={x.k}>{x.el}</li>)}</ul>
  </>;
}
