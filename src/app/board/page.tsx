import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import AutoRefresh from "@/components/school/AutoRefresh";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import OMER from "@/data/omer.json";
import { YAHRZEITS } from "@/data/yahrzeits";
import { KID, parashot } from "@/lib/alon";
import { addDays, gregDate, hebrewDate, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { hdate, omerDay, parashaOf, plus, prayerNotes, utc } from "@/lib/hebrew-year";
import { mitzvaOfDay } from "@/lib/mitzvot";
import { CITIES, DAY_TIME_LABELS, dayTimes, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";

export const dynamic = "force-dynamic";
const description = "לוח קיר לבית הכנסת: זמני היום, הפרשה, תוספות בתפילה, הילולות ומצווה ליום. למסך או להדפסה.";
export const metadata: Metadata = { title: "לוח קיר לבית הכנסת", description, openGraph: { title: "לוח קיר לבית הכנסת", description, images: [ogPage("/board")] } };

export default async function BoardPage({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  const want = (await searchParams).c, city = CITIES.find((c) => c.id === want) ?? CITIES[0];
  const iso = todayIso(), date = parseIso(iso)!, h = hdate(utc(iso)), fri = nextFriday(date), sat = addDays(toIso(fri), 1);
  const list = parashot(), pars = parashaOf(utc(sat)).map((n) => list[n - 1]);
  const times = dayTimes(date, city), sh = shabbatTimes(fri, city), n = omerDay(iso);
  const week = Array.from({ length: 7 }, (_, i) => hdate(plus(utc(iso), i))).flatMap((d) => YAHRZEITS.filter((y) => y.day === d.d && (y.month === d.m || (y.month === "Adar" && d.m === (y.adar2 ? "Adar II" : "Adar I")))));
  const card = "rounded-2xl border border-line bg-surface p-6", h2 = "text-lg font-bold text-accent";
  return (
    <main className="mx-auto max-w-7xl px-4 py-8" data-board>
      <AutoRefresh />
      <div className="no-print"><Breadcrumbs items={[{ label: "לוח קיר" }]} /></div>
      <h1 className="sr-only">לוח קיר לבית הכנסת</h1>
      <form className="no-print mt-4 flex flex-wrap items-end gap-3"><label>עיר<select name="c" key={city.id} defaultValue={city.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{CITIES.map((c) => <option key={c.id} value={c.id}>{c.he}</option>)}</select></label><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">הצגה</button><PrintButton label="הדפסה" /></form>
      <p className="mt-6 font-serif text-4xl font-bold sm:text-6xl">{hebrewDate(date)}</p>
      <p className="mt-1 text-xl text-muted">{gregDate(date)}, {city.he}</p>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <section className={`${card} lg:row-span-2`} aria-labelledby="b-t"><h2 id="b-t" className={h2}>זמני היום</h2><dl className="mt-3 text-xl">{DAY_TIME_LABELS.map(([k, l]) => <div key={k} className="flex justify-between gap-4 border-b border-line py-2"><dt>{l}</dt><dd className="font-bold tabular-nums">{fmtTime(times[k], city.tz)}</dd></div>)}</dl></section>
        <section className={card} aria-labelledby="b-s"><h2 id="b-s" className={h2}>השבת</h2><p className="mt-2 font-serif text-4xl font-bold">{pars.length ? pars.map((p) => p.he).join("־") : "שבת וחג"}</p><p className="mt-3 text-xl">הדלקת נרות {fmtTime(sh.candles, city.tz)}</p><p className="text-xl">צאת השבת {fmtTime(sh.havdalah, city.tz)}</p></section>
        <section className={card} aria-labelledby="b-p"><h2 id="b-p" className={h2}>בתפילה היום</h2><ul className="mt-2 text-xl leading-loose">{prayerNotes(h).map((x) => <li key={x}>{x}</li>)}{n !== null && n < 49 && <li>הערב בעומר: {OMER[n].c}</li>}</ul></section>
        <section className={card} aria-labelledby="b-m"><h2 id="b-m" className={h2}>מצווה ליום</h2><p className="mt-2 font-serif text-2xl leading-relaxed">{mitzvaOfDay(iso).t}</p></section>
        <section className={card} aria-labelledby="b-h"><h2 id="b-h" className={h2}>הילולות השבוע</h2><ul className="mt-2 text-xl leading-loose">{week.length ? week.map((y) => <li key={y.he}>{y.he}</li>) : <li className="text-muted">אין ברשימה השבוע</li>}</ul></section>
      </div>
      {pars[0] && <section className={`${card} mt-5`} aria-labelledby="b-d"><h2 id="b-d" className={h2}>מחשבה לשבת</h2><p className="mt-2 font-serif text-3xl leading-relaxed">{KID[pars[0].id].d}</p></section>}
      <p className="mt-6 text-muted">הזמנים מחושבים לפי מיקום העיר. זמני התפילות נקבעים לפי לוח הקהילה.</p>
    </main>
  );
}
