"use client";

import { useMemo, useState } from "react";
import { useClientValue } from "@/lib/local-store";
import { hdate, isoOf } from "@/lib/hebrew-year";
import { yearPages } from "@/lib/month-pages";
import { toHebrewNumeral } from "@/lib/refs";
import { familyDaysStore, familyDayLabel, nextFamilyDays } from "./FamilyDays";
import PrintButton from "@/components/school/PrintButton";

const DOW = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
export default function WallCalendar() {
  const now = useClientValue(() => hdate(new Date()).y, 0), [pick, setPick] = useState(0), [one, setOne] = useState(""), fam = familyDaysStore.use(), y = pick || now;
  const pages = useMemo(() => (y ? yearPages(y) : []), [y]);
  const mine = useMemo(() => { const m = new Map<string, string[]>(); if (pages.length) { const a = pages[0].days[0].iso, z = pages[pages.length - 1].days.at(-1)!.iso; for (const d of fam) for (const x of nextFamilyDays(d, a, 2)) if (x.iso <= z) m.set(x.iso, [...(m.get(x.iso) ?? []), familyDayLabel(d)]); } return m; }, [pages, fam]);
  if (!y) return <div className="mt-10 h-96" />;
  const today = isoOf(new Date()), B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-bg";
  return (
    <div data-wall-calendar={y}>
      <div className="no-print mt-8 flex flex-wrap items-center gap-3">
        {[now, now + 1].map((n) => <button key={n} type="button" className={B} aria-pressed={y === n} onClick={() => setPick(n)}>{toHebrewNumeral(n % 1000)}</button>)}
        <label className="text-lg">חודש <select value={one} onChange={(e) => setOne(e.target.value)} className="ms-2 min-h-12 rounded-lg border border-line bg-surface px-3"><option value="">כל השנה</option>{pages.map((m) => <option key={m.key} value={m.key}>{m.he}</option>)}</select></label>
        <PrintButton label={one ? "הדפסת העמוד" : `הדפסת ${pages.length} עמודים`} primary />
        <a href="/family-days" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">הוספת ימים של המשפחה</a>
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-2 print:block print:gap-0">
        {pages.filter((m) => !one || m.key === one).map((m) => (
          <section key={m.key} className="wcal" aria-label={`${m.he} ${m.year}`} data-month={m.key}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/scenes/${m.scene}.webp`} alt="" loading="eager" width={1600} height={900} />
            <div className="wcal-h"><h2>{m.he}</h2><p>{m.year}</p><p>{m.civil}</p></div>
            <div className="wcal-g" role="list">
              {DOW.map((d) => <span key={d} className="wcal-d" aria-hidden>{d}</span>)}
              {m.days.map((d, i) => <div key={d.iso} role="listitem" className="wcal-c" style={i ? undefined : { gridColumnStart: d.dow + 1 }} data-sat={d.dow === 6 ? "" : undefined} data-fest={d.fest ? "" : undefined} data-today={d.iso === today ? "" : undefined}>
                <p className="wcal-n"><b>{d.he}</b><span>{d.civil}</span></p>{d.parasha && <p className="wcal-p">{d.parasha}</p>}{d.note && <p className="wcal-t">{d.note}</p>}{mine.get(d.iso)?.map((t) => <p key={t} className="wcal-f">{t}</p>)}</div>)}
            </div>
          </section>
        ))}
      </div>
      <p className="no-print mt-8 text-muted">ימי השבוע הם לפי התאריך הלועזי; כל יום עברי מתחיל בערב שלפניו. החגים והפרשות לפי ארץ ישראל.</p>
    </div>
  );
}
