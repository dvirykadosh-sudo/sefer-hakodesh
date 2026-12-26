"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { daysTo } from "@/lib/holidays";
import { todayIso } from "@/lib/halacha-days";
import { createLocalStore } from "@/lib/local-store";
const store = createLocalStore<string[]>("sefer:prep", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string").slice(-1200) : []));
export interface PrepDay { left: number; date: string; learn: { t: string; h: string }[]; task?: string }
/** שלושים הימים שלפני החג: לימוד בכל יום ומשימה בימים הקבועים. הסימון נשמר במכשיר, ומתחיל מחדש בכל שנה */
export default function Prep({ id, iso, days }: { id: string; iso: string; days: PrepDay[] }) {
  const done = store.use(), [left, setLeft] = useState<number | null>(null);
  useEffect(() => setLeft(daysTo(new Date(iso + "T12:00:00Z"), todayIso())), [iso]);
  const key = (d: number, k: string) => `${iso}:${id}:${d}:${k}`, flip = (k: string) => store.set((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  const n = days.reduce((s, d) => s + (done.includes(key(d.left, "l")) ? 1 : 0) + (d.task && done.includes(key(d.left, "t")) ? 1 : 0), 0), all = days.reduce((s, d) => s + (d.task ? 2 : 1), 0);
  return <div data-prep><p role="status" className="mt-6 text-xl">{left === null ? "" : left > 30 ? `ההכנה מתחילה בעוד ${left - 30} ימים. אפשר להקדים.` : left > 0 ? `נשארו ${left === 1 ? "יום אחד" : `${left} ימים`} לחג.` : "החג כאן."} {n > 0 && `סומנו ${n} מתוך ${all}.`}</p>
    <ol className="mt-4 border-t border-line">{days.map((d) => <li key={d.left} aria-current={d.left === left ? "date" : undefined} className={`grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[11rem_1fr] ${d.left === left ? "bg-surface px-4" : ""}`}><p className="font-serif text-xl font-bold">{d.left === 1 ? "ערב החג" : `${d.left} ימים לפני`}<span className="block font-sans text-base font-normal text-muted">{d.date}</span></p><div>
      {d.task && <label className="flex min-h-11 cursor-pointer items-center gap-3 text-xl"><input type="checkbox" className="size-6 shrink-0" checked={done.includes(key(d.left, "t"))} onChange={() => flip(key(d.left, "t"))} /><span className={done.includes(key(d.left, "t")) ? "text-muted line-through" : ""}>{d.task}</span></label>}
      {d.learn.length > 0 && <div className="flex min-h-11 items-center gap-3 text-lg"><input type="checkbox" className="size-6 shrink-0" aria-label={`למדתי: ${d.learn.map((x) => x.t).join(", ")}`} checked={done.includes(key(d.left, "l"))} onChange={() => flip(key(d.left, "l"))} /><span className="flex flex-wrap gap-x-5">{d.learn.map((x) => <Link key={x.h} href={x.h} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{x.t}</Link>)}</span></div>}</div></li>)}</ol></div>;
}
