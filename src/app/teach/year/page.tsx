import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { HOLIDAYS, parashot } from "@/lib/alon";
import { gregDate, hebrewDate, todayIso } from "@/lib/halacha-days";
import { hdate, isoOf, parashaOf, plus, roshHashana, utc } from "@/lib/hebrew-year";
import { nextHoliday } from "@/lib/holidays";
import { hebNumeral } from "@/lib/story-labels";

export const dynamic = "force-dynamic";
const description = "לוח שנת לימודים: כל השבתות, הפרשות והחגים בארץ ישראל, עם עלון לכל שבוע.";
export const metadata: Metadata = { title: "לוח שנת לימודים", description, openGraph: { title: "לוח שנת לימודים", description, images: [ogPage("/teach/year")] } };

export default async function YearPage({ searchParams }: { searchParams: Promise<{ y?: string }> }) {
  const now = hdate(utc(todayIso())).y;
  const y = Math.min(now + 5, Math.max(now - 1, Number.parseInt((await searchParams).y ?? "", 10) || now));
  const list = parashot(), start = roshHashana(y), end = roshHashana(y + 1);
  const rows: { iso: string; day: Date; he: string; id?: string }[] = HOLIDAYS.map((h) => { const day = nextHoliday(h.id, isoOf(start)); return { iso: isoOf(day), day, he: h.he, id: h.id }; });
  for (let d = start; d < end; d = plus(d, 1)) if (d.getUTCDay() === 6) {
    const p = parashaOf(d).map((n) => list[n - 1]);
    if (!p.length && rows.some((r) => r.iso === isoOf(d))) continue;
    rows.push({ iso: isoOf(d), day: d, he: p.length ? `פרשת ${p.map((x) => x.he).join("־")}` : "שבת של חג", id: p[0]?.id });
  }
  rows.sort((a, b) => a.iso.localeCompare(b.iso));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "לוח שנת לימודים" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">שנת {hebNumeral(y % 1000)}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">כל השבתות והחגים בארץ ישראל. לחיצה על שבוע פותחת עלון מוכן.</p>
      <nav aria-label="בחירת שנה" className="no-print mt-6 flex flex-wrap items-center gap-6">
        {y > now - 1 && <Link href={`/teach/year?y=${y - 1}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">שנת {hebNumeral((y - 1) % 1000)}</Link>}
        {y < now + 5 && <Link href={`/teach/year?y=${y + 1}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">שנת {hebNumeral((y + 1) % 1000)}</Link>}
        <PrintButton label="הדפסת הלוח" />
      </nav>
      <table className="mt-8 w-full text-lg" data-year={y}><thead><tr className="border-b border-line"><th className="py-2 text-start">תאריך</th><th className="text-start">מה קוראים או חוגגים</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.iso + r.he} className="break-inside-avoid border-b border-line"><td className="py-2 pe-4">{hebrewDate(r.day)}<small className="block text-muted">{gregDate(r.day)}</small></td><td className="font-serif text-xl font-bold">{r.id ? <Link href={`/alon?p=${r.id}`} className="inline-flex min-h-11 items-center hover:text-accent">{r.he}</Link> : r.he}</td></tr>)}</tbody></table>
    </main>
  );
}
