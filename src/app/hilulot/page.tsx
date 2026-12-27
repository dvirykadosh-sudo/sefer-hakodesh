import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { LEARN } from "@/data/yahrzeit-learn";
import { YAHRZEITS } from "@/data/yahrzeits";
import { gregDate, hebrewDate, todayIso } from "@/lib/halacha-days";
import { hebrewBirthday, hdate, isoOf, utc } from "@/lib/hebrew-year";
import { daysTo, inDays } from "@/lib/holidays";

export const dynamic = "force-dynamic";
const description = "לוח ימי הפטירה של גדולי ישראל: מי הבא בתור, מי היה ומה לומדים לזכרו.";
export const metadata: Metadata = { title: "הילולות צדיקים", description, openGraph: { title: "הילולות צדיקים", description, images: [ogPage("/hilulot")] } };

export default function HilulotPage() {
  const today = todayIso(), from = utc(today), y = hdate(from).y;
  const list = YAHRZEITS.map((r) => {
    const b = { y: 0, m: r.adar2 ? "Adar II" : r.month === "Adar" ? "Adar I" : r.month, d: r.day };
    const day = [y, y + 1].map((n) => hebrewBirthday(b, n)).find((d) => isoOf(d) >= today)!;
    return { r, day };
  }).sort((a, b) => a.day.getTime() - b.day.getTime());
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "הילולות צדיקים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">הילולות צדיקים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">ימי הפטירה של גדולי ישראל, מהקרוב לרחוק. נוהגים להדליק נר, ללמוד מתורתם ולומר תהילים.</p>
      <p className="mt-4 flex flex-wrap gap-x-8">{[["/tehillim", "תהילים לפי שם"], ["/commentators", "המפרשים וספריהם"], ["/calendar", "הלוח המלא"]].map(([u, t]) => <Link key={u} href={u} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</p>
      <ol className="tl mt-8" data-hilulot>{list.map(({ r, day }) => <li key={r.he + r.month}><b className="text-accent">{hebrewDate(day).replace(/^יום \S+, /, "")}</b><div><h2 className="font-serif text-2xl font-bold">{r.he}</h2><p className="mt-1 text-lg">{r.known}</p><p className="mt-1 text-muted">{gregDate(day)}, {inDays(daysTo(day, today))}</p>{LEARN[r.he] && <p className="mt-2 max-w-2xl text-lg leading-relaxed" data-learn>לומדים לזכרו: {LEARN[r.he][0]} <Link href={LEARN[r.he][1]} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{LEARN[r.he][2]}</Link></p>}</div></li>)}</ol>
      <p className="mt-8 text-muted">התאריכים לפי דפי ימי השנה בוויקיפדיה העברית. בשנה מעוברת יש מנהגים שונים לגבי אדר.</p>
    </main>
  );
}
