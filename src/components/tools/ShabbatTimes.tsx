"use client";

import { useEffect, useMemo, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { hebrewDateParts } from "@/lib/lashon";
import { CITIES, DAY_TIME_LABELS, dayTimes, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";

const prefs = createLocalStore<{ city: string; offset: number | null }>("sefer:shabbat-city", { city: "jerusalem", offset: null });

/** זמני כניסת השבת ויציאתה לעיר נבחרת (בלי מיקום אוטומטי) — לשבת הקרובה ולשלוש הבאות */
export default function ShabbatTimes() {
  const p = prefs.use();
  const city = CITIES.find((c) => c.id === p.city) ?? CITIES[0];
  const offset = p.offset ?? city.candles;
  const weeks = useMemo(() => {
    const first = nextFriday(new Date());
    return [0, 1, 2, 3].map((i) => shabbatTimes(new Date(first.getFullYear(), first.getMonth(), first.getDate() + i * 7), city, offset));
  }, [city, offset]);
  const dateFmt = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long" });
  // התאריך נקבע רק בדפדפן (שעון המשתמש) — כדי שהרינדור בשרת ובדפדפן יהיה זהה
  const [day, setDay] = useState("");
  useEffect(() => {
    const n = new Date();
    setDay(`${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`);
  }, []);
  const times = useMemo(() => {
    const [y, m, d] = day.split("-").map(Number);
    return y && m && d ? dayTimes(new Date(y, m - 1, d), city) : null;
  }, [day, city]);

  return (
    <section id="shabbat" className="scroll-mt-24 rounded-3xl border-2 border-line bg-surface p-5 lg:col-span-2" aria-labelledby="t-shabbat">
      <h2 id="t-shabbat" className="font-serif text-2xl font-bold">
        🕯️ זמני שבת
      </h2>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="block text-muted">עיר</span>
          <select value={city.id} onChange={(e) => prefs.set({ city: e.target.value, offset: null })} className="mt-1 rounded-xl border-2 border-line bg-bg px-3 py-2 outline-none focus:border-accent">
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.he}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="block text-muted">הדלקת נרות — דקות לפני השקיעה</span>
          <select value={offset} onChange={(e) => prefs.set({ city: city.id, offset: Number(e.target.value) })} className="mt-1 rounded-xl border-2 border-line bg-bg px-3 py-2 outline-none focus:border-accent">
            {[18, 20, 22, 30, 40].map((m) => (
              <option key={m} value={m}>
                {m}
                {m === city.candles ? " (המנהג הנפוץ בעיר)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">זמני שבת ב{city.he}</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 text-start">שבת</th>
              <th scope="col" className="py-1 text-start">🕯️ הדלקת נרות</th>
              <th scope="col" className="py-1 text-start">🌅 שקיעה</th>
              <th scope="col" className="py-1 text-start">✨ צאת השבת</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w, i) => {
              const sat = new Date(w.friday.getFullYear(), w.friday.getMonth(), w.friday.getDate() + 1);
              return (
                <tr key={i} className={`border-t border-line ${i === 0 ? "font-bold" : ""}`}>
                  <td className="py-2">
                    {dateFmt.format(w.friday)}
                    <span className="block text-xs font-normal text-muted">{hebrewDateParts(sat)?.text}</span>
                  </td>
                  <td className="py-2 font-serif text-lg tabular-nums">{fmtTime(w.candles, city.tz)}</td>
                  <td className="py-2 tabular-nums">{fmtTime(w.sunsetFri, city.tz)}</td>
                  <td className="py-2 font-serif text-lg tabular-nums">{fmtTime(w.havdalah, city.tz)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h3 id="t-day" className="mt-6 font-serif text-xl font-bold">
        ☀️ זמני היום ב{city.he}
      </h3>
      <label className="mt-2 inline-block text-sm">
        <span className="block text-muted">תאריך</span>
        <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className="mt-1 rounded-xl border-2 border-line bg-bg px-3 py-2 outline-none focus:border-accent" />
      </label>
      {times && (
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3" aria-labelledby="t-day" data-day-times>
          {DAY_TIME_LABELS.map(([k, label]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-line py-1.5">
              <dt className="text-muted">{label}</dt>
              <dd className="font-serif text-lg tabular-nums">{fmtTime(times[k], city.tz)}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-2 text-xs text-muted">
        שעות זמניות לפי הגר״א (מהנץ עד השקיעה); עלות השחר 16.1°. חישוב אסטרונומי מקומי (דיוק של כדקה–שתיים). צאת השבת לפי 8.5° מתחת לאופק; יש קהילות שנוהגות אחרת (למשל רבנו תם). לזמנים מדויקים — לוח הקהילה.
      </p>
    </section>
  );
}
