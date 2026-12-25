"use client";

import Link from "next/link";
import { useClientValue } from "@/lib/local-store";
import { statsStore } from "@/lib/stats";
/** קיר הש״ס: אבן לכל מסכת, וזהב שעולה בה לפי מספר העמודים שנלמדו */
export default function ShasWall({ list }: { list: { en: string; he: string; n: number; seder: string; first: string }[] }) {
  const st = statsStore.use(), ready = useClientValue(() => true, false), got = new Map<string, number>();
  if (ready) for (const [r, v] of Object.entries(st.refs)) if (v.completedAt) { const b = r.split(".")[0]; got.set(b, (got.get(b) ?? 0) + 1); }
  const all = list.reduce((s, b) => s + b.n, 0), done = list.reduce((s, b) => s + Math.min(b.n, got.get(b.en) ?? 0), 0);
  return (
    <div data-shas={done}>
      <p className="mt-6 text-2xl" role="status"><b className="font-serif text-6xl">{done}</b> מתוך {all.toLocaleString("he")} עמודים.</p>
      {[...new Set(list.map((b) => b.seder))].map((s) => <section key={s} className="mt-10" aria-label={s}><h2 className="font-serif text-4xl font-bold">{s}</h2><ul className="shas mt-4">{list.filter((b) => b.seder === s).map((b) => { const g = Math.min(b.n, got.get(b.en) ?? 0); return <li key={b.en} style={{ flexGrow: b.n }}><Link prefetch={false} href={b.first}><i aria-hidden style={{ height: `${(g / b.n) * 100}%` }} /><b>{b.he}</b><span>{g ? `${g} מתוך ${b.n}` : `${b.n} עמודים`}</span></Link></li>; })}</ul></section>)}
    </div>
  );
}
