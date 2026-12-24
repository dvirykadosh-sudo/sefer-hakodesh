"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fmtTime } from "@/lib/zmanim";
import { useCity } from "@/lib/city-pref";
import { serviceNow } from "@/lib/siddur-day";
import { bearingTo } from "@/lib/compass";

/** דף הבית: התפילה שזמנה עכשיו, והכיוון אל מקום המקדש */
export default function PrayerNow({ names }: { names: Record<string, string> }) {
  const city = useCity();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const s = now ? serviceNow(now, city) : null;
  return (
    <div className="grid items-center gap-12 md:grid-cols-[1.3fr_1fr]" data-prayer-now>
      <div>
        <h2 id="home-siddur" className="font-serif text-4xl font-bold sm:text-6xl">סידור עדות המזרח</h2>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">מנוקד ומלא. התוספות של היום מסומנות בתוך התפילה, וזמני היום מחושבים לפי העיר שלכם.</p>
        <p className="mt-6 min-h-16 font-serif text-2xl font-bold">{s ? <>עכשיו: {names[s.id]}{s.until && <span className="block font-sans text-base font-normal text-muted">{s.label} ב-{fmtTime(s.until, city.tz)}, {city.he}</span>}</> : null}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={s ? `/siddur/${s.id}` : "/siddur"} className="press rounded-lg bg-accent px-6 py-3 font-semibold text-bg">פתיחת התפילה</Link>
          <Link href="/siddur" className="press rounded-lg border border-line bg-surface px-6 py-3 font-semibold hover:border-accent">לכל הסידור</Link>
        </div>
      </div>
      <Link href="/compass" className="group block text-center" aria-label="מצפן אל מקום המקדש">
        <span className="cmp cmp-mini block" aria-hidden>
          <span className="cmp-body block">
            <span className="cmp-rose block"><svg viewBox="-200 -200 400 400">{Array.from({ length: 8 }, (_, i) => i * 45).sort((a, b) => (b % 90) - (a % 90)).map((d) => <g key={d} transform={`rotate(${d})`}><path d={`M0 ${d % 90 ? -100 : -160} L${d % 90 ? 15 : 21} -24 L0 0Z`} fill="var(--cmp-a)" /><path d={`M0 ${d % 90 ? -100 : -160} L${d % 90 ? -15 : -21} -24 L0 0Z`} fill="var(--cmp-b)" /></g>)}</svg>
              <span className="cmp-needle block" style={{ transform: `translateZ(26px) rotate(${bearingTo(city.lat, city.lon)}deg)` }}><svg viewBox="-200 -200 400 400"><path d="M0 -165 L13 -18 L0 -8Z" fill="#f3cf72" /><path d="M0 -165 L-13 -18 L0 -8Z" fill="#b5821f" /><path d="M0 92 L9 16 L0 8Z" fill="#8f97a3" /><path d="M0 92 L-9 16 L0 8Z" fill="#5d6470" /><circle r="13" fill="#d9a63a" /></svg></span>
            </span>
            <span className="cmp-glass block" />
          </span>
        </span>
        <span className="mt-10 block font-serif text-2xl font-bold group-hover:text-accent">מצפן אל מקום המקדש</span>
      </Link>
    </div>
  );
}
