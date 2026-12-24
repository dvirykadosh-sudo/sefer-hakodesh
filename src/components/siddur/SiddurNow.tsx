"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CITIES, dayTimes, fmtTime } from "@/lib/zmanim";
import { cityPref, isIsrael, useCity } from "@/lib/city-pref";
import { halachicDate, serviceNow, siddurDay } from "@/lib/siddur-day";
import { machzorNow } from "@/lib/machzor-books";
import { hebrewDateParts, omerSefira, omerText } from "@/lib/lashon";
import { prayerHref, siddurPrefs } from "@/lib/siddur-prefs";

/** ראש דף הסידור: התאריך, התפילה שזמנה עכשיו, מה מיוחד היום והזמנים */
export default function SiddurNow({ names }: { names: Record<string, string> }) {
  const city = useCity();
  const { last, favs } = siddurPrefs.use();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <div className="shimmer h-72 rounded-xl" aria-hidden />;
  const { date, night } = halachicDate(now, city);
  const d = siddurDay(date, isIsrael(city.tz));
  const s = serviceNow(now, city);
  const h = hebrewDateParts(date);
  const season = h && machzorNow(h.monthEn, h.day);
  const local = new Date(now.toLocaleString("en-US", { timeZone: city.tz }));
  const t = dayTimes(local, city);
  const mins = s.until ? Math.max(0, Math.round((s.until.getTime() - now.getTime()) / 60_000)) : 0;
  const rows: [string, Date | null][] = [["עלות השחר", t.alot], ["זריחה", t.sunrise], ["סוף זמן קריאת שמע", t.shema], ["סוף זמן תפילה", t.tefila], ["חצות", t.chatzot], ["שקיעה", t.sunset], ["צאת הכוכבים", t.tzeit]];
  const nextRow = rows.findIndex(([, x]) => x && x > now);
  return (
    <div data-siddur-now>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-lg text-muted">{night ? `ליל ${d?.text ?? ""}` : d?.text}</p>
          <h2 className="mt-1 font-serif text-5xl font-bold sm:text-6xl">{names[s.id]}</h2>
          {s.until && (
            <p className="mt-2 text-lg text-muted" role="status">
              {s.label} ב-{fmtTime(s.until, city.tz)}, בעוד {mins >= 60 ? `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")} שעות` : `${mins} דקות`}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/siddur/${s.id}`} className="press rounded-lg bg-accent px-8 py-3.5 text-lg font-bold text-bg">פתיחת הסידור</Link>
            {last && (names[last.g] ?? last.he) && <Link href={`${prayerHref(last.g)}#${last.p}`} className="press rounded-lg border border-line bg-surface px-6 py-3.5 font-semibold hover:border-accent">חזרה ל{names[last.g] ?? last.he}</Link>}
          </div>
          <ul className="mt-8 space-y-1.5 border-s-2 border-gold ps-5 font-serif text-lg leading-relaxed" data-notices>
            {season && <li><Link href={`/machzor/${season.id}`} className="text-accent underline underline-offset-4">{season.he}</Link></li>}
            {d?.notices.map((n) => <li key={n}>{n}</li>)}
            {d?.omer && <li>ספירת העומר: {omerText(d.omer)} ({omerSefira(d.omer)}). <Link href="/siddur/counting-of-the-omer" className="text-accent underline underline-offset-4">לברכה</Link></li>}
          </ul>
        </div>
        <div>
          <label className="flex items-center gap-3 text-sm text-muted">
            זמנים לפי
            <select value={city.id} onChange={(e) => cityPref.set((p) => ({ ...p, city: e.target.value }))} className="min-h-10 rounded-lg border px-2 text-ink">
              {CITIES.map((c) => <option key={c.id} value={c.id}>{c.he}</option>)}
            </select>
          </label>
          <dl className="mt-3">
            {rows.map(([l, x], i) => (
              <div key={l} className={`flex justify-between border-b border-line py-2 ${i === nextRow ? "font-bold text-accent" : x && x < now ? "text-muted" : ""}`}><dt>{l}</dt><dd className="tabular-nums">{fmtTime(x, city.tz)}</dd></div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-muted">חישוב אסטרונומי, בקירוב של דקה או שתיים. לא לסמוך על הדקה האחרונה.</p>
        </div>
      </div>
      {favs.length > 0 && (
        <p className="mt-8 flex flex-wrap gap-x-6"><span className="py-2 text-muted">המועדפים שלי</span>{favs.map((f) => <Link key={f.g + f.p} href={`${prayerHref(f.g)}#${f.p}`} className="py-2 font-semibold text-accent underline-offset-4 hover:underline">{f.he}</Link>)}</p>
      )}
    </div>
  );
}
