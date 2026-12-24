"use client";

import { createLocalStore } from "@/lib/local-store";

const store = createLocalStore<string[]>("sefer:checks", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string").slice(-1500) : []));
const flip = (id: string) => store.set((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

/** רשימת הכנות עם סימון שנשמר במכשיר. id כולל את התאריך או השנה, ולכן הרשימה מתחילה מחדש בכל פעם */
export default function Checklist({ id, items }: { id: string; items: string[] }) {
  const l = store.use(), n = items.filter((_, i) => l.includes(`${id}:${i}`)).length;
  return (
    <div data-checklist>
      <p role="status" className="no-print mt-2 text-muted">{n === items.length ? "הכול מוכן." : `סומנו ${n} מתוך ${items.length}`}</p>
      <ul className="mt-2">{items.map((t, i) => { const k = `${id}:${i}`, on = l.includes(k); return <li key={k} className="border-b border-line"><label className="flex min-h-12 cursor-pointer items-center gap-3 py-2 text-lg"><input type="checkbox" className="h-5 w-5 shrink-0" checked={on} onChange={() => flip(k)} /><span className={on ? "text-muted line-through" : ""}>{t}</span></label></li>; })}</ul>
    </div>
  );
}

export function CheckOne({ id, label }: { id: string; label: string }) {
  const on = store.use().includes(id);
  return <label className="no-print flex min-h-11 cursor-pointer items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={on} onChange={() => flip(id)} /> {label}</label>;
}
