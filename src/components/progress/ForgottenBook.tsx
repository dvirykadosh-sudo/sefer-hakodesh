"use client";

import Link from "next/link";
import { bookSize, findBook } from "@/lib/catalog";
import { createLocalStore, useClientValue } from "@/lib/local-store";
import { studyHref } from "@/lib/refs";
import { statsStore } from "@/lib/stats";

const later = createLocalStore<Record<string, number>>("sefer:book-later", {}, (r) => (r && typeof r === "object" && !Array.isArray(r) ? Object.fromEntries(Object.entries(r).filter((e): e is [string, number] => typeof e[1] === "number")) : {}));
const now = () => Date.now(), MONTH = 30 * 86_400_000;
/** ספר שהתחלתם ולא חזרתם אליו חודש. אחד בלבד, ואפשר לדחות */
export default function ForgottenBook() {
  const refs = statsStore.use().refs, off = later.use(), t = useClientValue(now, 0), by = new Map<string, { at: number; u: string; he: string; n: number }>();
  if (!t) return null;
  for (const [u, r] of Object.entries(refs)) { const b = u.split(".")[0], x = by.get(b); by.set(b, { n: (x?.n ?? 0) + 1, ...(x && x.at >= r.lastAt ? { at: x.at, u: x.u, he: x.he } : { at: r.lastAt, u, he: r.heRef }) }); }
  const hit = [...by].filter(([b, x]) => { const k = findBook(b.replace(/_/g, " ")); return k && x.n >= 2 && x.n < bookSize(k) && x.at < t - MONTH && (off[b] ?? 0) < t - MONTH; }).sort((a, b) => b[1].n - a[1].n)[0];
  if (!hit) return null;
  const [b, x] = hit, k = findBook(b.replace(/_/g, " "))!;
  return (
    <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-surface p-5" data-forgotten>
      <p className="text-lg"><b className="block font-serif text-2xl">{k.he} מחכה לכם</b>עצרתם ב{x.he}, לפני {Math.floor((t - x.at) / 86_400_000)} ימים.</p>
      <div className="flex gap-3"><Link href={studyHref(x.u)} className="press inline-flex min-h-12 items-center rounded-lg bg-accent px-6 font-bold text-bg">ממשיכים</Link><button type="button" onClick={() => later.set((l) => ({ ...l, [b]: Date.now() }))} className="press min-h-12 rounded-lg border border-line px-5">לא עכשיו</button></div>
    </section>
  );
}
