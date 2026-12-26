"use client";
import Link from "next/link";
import { useState } from "react";
import Listen from "@/components/school/Listen";
import { useClientValue } from "@/lib/local-store";
import { todayIso } from "@/lib/progress-date";
import type { KidTale } from "@/lib/kid-stories";
/** הסיפור של הערב. הסדר קבוע, וכל תאריך מקבל סיפור אחר */
export default function Tonight({ list, art }: { list: KidTale[]; art: Record<string, string> }) {
  const iso = useClientValue(() => todayIso(), ""), [d, setD] = useState(0);
  if (!iso) return <p className="mt-8 text-muted">טוען את הסיפור של הערב…</p>;
  const n = Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000) + d, s = list[((n % list.length) + list.length) % list.length];
  return <section className="mt-8" data-tonight><p className="text-lg text-gold">{d === 0 ? "הערב" : d === 1 ? "מחר" : d === -1 ? "אתמול" : new Date(n * 86_400_000).toLocaleDateString("he-IL", { day: "numeric", month: "long", timeZone: "UTC" })}</p>
    <h2 className="font-serif text-4xl font-bold sm:text-5xl">{s.t}</h2><svg viewBox="0 0 100 100" className="k-art mt-5 !h-40 !w-40" aria-hidden dangerouslySetInnerHTML={{ __html: art[s.art] }} />
    <div className="mt-4"><Listen target="[data-tale]" /></div><div data-tale className="mt-3 font-serif text-3xl leading-relaxed"><p>{s.x}</p></div>
    {s.q && <p className="mt-6 border-t border-line pt-4 text-2xl font-bold">{s.q}</p>}<p className="mt-3 text-lg"><Link href={s.href} className="text-accent underline underline-offset-4">{s.ref}</Link></p>
    <div className="no-print mt-8 flex flex-wrap gap-3"><button type="button" className="btn btn-2" onClick={() => setD(d - 1)}>היום שלפני</button>{d !== 0 && <button type="button" className="btn btn-3" onClick={() => setD(0)}>הסיפור של הערב</button>}<button type="button" className="btn btn-1" onClick={() => setD(d + 1)}>עוד סיפור</button></div>
    <p className="mt-6 text-muted">{list.length} סיפורים במחזור.</p></section>;
}
