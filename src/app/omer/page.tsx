import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckOne } from "@/components/school/Checklist";
import OmerWall from "@/components/play/OmerWall";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import OMER from "@/data/omer.json";
import { todayIso } from "@/lib/halacha-days";
import { isoOf, omerDay, plus } from "@/lib/hebrew-year";
import { daysTo, inDays, nextHoliday } from "@/lib/holidays";

export const dynamic = "force-dynamic";
const description = "ספירת העומר: מה סופרים הערב, לוח של 49 הימים בנוסח עדות המזרח ומידה לכל יום.";
export const metadata: Metadata = { title: "ספירת העומר", description, openGraph: { title: "ספירת העומר", description, images: [ogPage("/omer")] } };
const heb = (s: string) => s.replace(/"/g, "״").replace(/^([א-ת]) /, "$1׳ ");

export default function OmerPage() {
  const today = todayIso(), n = omerDay(today), pesach = nextHoliday("pesach", today);
  const now = n ? OMER[n - 1] : null, tonight = n !== null && n < 49 ? OMER[n] : null;
  const start = plus(pesach, 0);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageScene name="zeraim" y="60%" />
      <div className="no-print"><Breadcrumbs items={[{ href: "/holidays", label: "חגים ומועדים" }, { label: "ספירת העומר" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">ספירת העומר</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">ארבעים ותשעה ימים מפסח ועד שבועות. סופרים בכל לילה, אחרי צאת הכוכבים, בעמידה ובברכה.</p>
      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8" data-omer-now>
        {n === null ? <p className="font-serif text-2xl font-bold">הספירה מתחילה בליל ט״ז בניסן, אחרי ליל הסדר. פסח {inDays(daysTo(start, today))}.</p> : <>
          {now && <p className="text-lg text-muted">במשך היום הזה, עד השקיעה: {now.c}</p>}
          {tonight ? <><h2 className="mt-3 text-lg font-bold">הערב סופרים</h2><p className="text-source mt-2 text-3xl">הַיּוֹם {tonight.c}</p><p className="mt-2 text-muted">{tonight.m}</p></> : <p className="mt-3 font-serif text-2xl font-bold">הספירה הושלמה. הערב חג השבועות.</p>}
        </>}
        <Link href="/siddur/counting-of-the-omer" className="mt-4 inline-flex min-h-11 items-center text-accent underline underline-offset-4">הברכה והנוסח המלא בסידור</Link>
      </div>
      <OmerWall days={OMER} now={n} />
      <section className="mt-12" aria-labelledby="o-f"><h2 id="o-f" className="font-serif text-3xl font-bold">שאלות נפוצות</h2>
        <dl className="mt-3 text-lg leading-relaxed">{[["שכחתי לספור בלילה", "סופרים ביום בלי ברכה, ובלילה הבא ממשיכים לספור בברכה."], ["פספסתי יום שלם", "ממשיכים לספור בכל לילה בלי ברכה. אפשר לשמוע את הברכה מאחר."], ["מישהו שאל אותי איזה יום היום", "לפני שספרתם אומרים כמה היה אתמול, כדי לא לצאת ידי חובה בלי ברכה."], ["למה סופרים?", "כדי לחבר בין היציאה לחופש ובין מתן תורה. כל יום הוא צעד."]].map(([q, a]) => <div key={q} className="border-b border-line py-4"><dt className="font-bold">{q}</dt><dd>{a}</dd></div>)}</dl>
        <p className="mt-3 text-muted">הדברים מובאים ללימוד. במעשה שואלים רב.</p></section>
      <section className="mt-12" aria-labelledby="o-t"><h2 id="o-t" className="font-serif text-3xl font-bold">הלוח המלא</h2>
        <ol className="omer mt-5" data-omer>{OMER.map((o, i) => <li key={o.d} aria-current={n === i + 1 ? "date" : undefined}><b>{i + 1}</b><span className="text-muted">{heb(o.d)}</span><span className="font-serif text-lg">{o.c}</span><small className="text-muted">{o.m}</small>{n !== null && i < n && <CheckOne id={`omer:${isoOf(pesach)}:${i + 1}`} label="ספרתי" />}</li>)}</ol></section>
      <div className="no-print mt-12"><PrintButton label="הדפסת הלוח" /></div>
    </main>
  );
}
