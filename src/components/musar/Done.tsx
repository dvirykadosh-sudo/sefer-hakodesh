"use client";
import Link from "next/link";
import { useEffect } from "react";
import { createLocalStore } from "@/lib/local-store";
interface P { done: string[]; at: Record<string, number> }
const store = createLocalStore<P>("sefer:musar", { done: [], at: {} }, (r) => { const v = r as Partial<P> | null; return { done: Array.isArray(v?.done) ? v.done.filter((x): x is string => typeof x === "string") : [], at: v?.at && typeof v.at === "object" ? v.at : {} }; });
/** סימון שהקטע נלמד, במכשיר בלבד */
export default function Done({ id, n, unit }: { id: string; n: number; unit: string }) {
  const { done } = store.use(), k = `${id}:${n}`, on = done.includes(k);
  useEffect(() => store.set((p) => ({ ...p, at: { ...p.at, [id]: n } })), [id, n]);
  return <button type="button" className={on ? "btn btn-2" : "btn btn-1"} aria-pressed={on} onClick={() => store.set((p) => ({ ...p, done: on ? p.done.filter((x) => x !== k) : [...p.done, k] }))}>{on ? "סומן שלמדתי" : `סיימתי את ${unit === "יום" ? "היום" : unit === "שבוע" ? "השבוע" : `ה${unit}`}`}</button>;
}
export function Resume({ id, n, unit }: { id: string; n: number; unit: string }) {
  const { done, at } = store.use(), c = done.filter((x) => x.startsWith(id + ":")).length, next = Math.min(n, at[id] ?? 1);
  return <><p role="status" className="text-lg text-muted">{c ? `למדתם ${c} מתוך ${n}` : `${n} ${unit === "יום" ? "ימים" : unit === "שבוע" ? "שבועות" : "חלקים"}`}</p><Link href={`/musar/${id}/${next}`} className="btn btn-1 mt-3">{at[id] ? "להמשיך" : "להתחיל"}</Link></>;
}
export function Grid({ id, n, names }: { id: string; n: number; names: string[] }) {
  const { done } = store.use();
  return <ol className="mt-6 grid gap-x-10 border-t border-line sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: n }, (_, i) => <li key={i} className="border-b border-line"><Link href={`/musar/${id}/${i + 1}`} className="flex min-h-12 items-center gap-3 text-lg hover:text-accent"><b className="w-10 shrink-0 font-serif text-xl">{i + 1}</b><span className={done.includes(`${id}:${i + 1}`) ? "text-muted line-through" : ""}>{names[i]}</span></Link></li>)}</ol>;
}
