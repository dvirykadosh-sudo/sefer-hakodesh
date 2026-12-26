"use client";
import Link from "next/link";
import { createLocalStore } from "@/lib/local-store";
const store = createLocalStore<number[]>("sefer:pray-steps", []);
/** שלושים שלבים, מה שסומן נשמר במכשיר בלבד */
export default function Steps({ list }: { list: [string, string, string][] }) {
  const done = store.use(), cur = list.findIndex((_, i) => !done.includes(i));
  return <><p role="status" className="mt-8 text-xl">{done.length ? `סימנתם ${done.length} מתוך ${list.length}.` : "מתחילים בשבוע הראשון."} {cur >= 0 ? <>עכשיו: <b>{list[cur][0]}</b>.</> : "סיימתם את כל השלבים."}</p>
    <ol className="mt-4 border-t border-line" data-steps>{list.map(([t, x, g], i) => <li key={i} className="grid grid-cols-[3rem_1fr] items-start gap-3 border-b border-line py-4"><input type="checkbox" className="mt-2 size-7 accent-[var(--accent)]" aria-label={`שבוע ${i + 1}: ${t}`} checked={done.includes(i)} onChange={(e) => store.set((l) => (e.target.checked ? [...l, i] : l.filter((k) => k !== i)))} /><div className={done.includes(i) ? "text-muted" : ""}><h2 className="font-serif text-2xl font-bold">{t}</h2><p className="mt-1 text-lg leading-relaxed">{x}</p><Link href={`/siddur/${g}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לסידור</Link></div></li>)}</ol></>;
}
