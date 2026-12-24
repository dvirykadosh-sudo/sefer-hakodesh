import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { ART } from "@/data/kid-art";
import { HOLIDAYS } from "@/lib/alon";
import { hebrewDate, todayIso } from "@/lib/halacha-days";
import { daysTo, inDays, nextHoliday } from "@/lib/holidays";

export const dynamic = "force-dynamic";
const description = "כל חג בדף אחד: התאריך, המקור, מאמר, סיפור והלכה, תפילות, הכנות ועלונים לפי גיל.";
export const metadata: Metadata = { title: "חגים ומועדים", description, openGraph: { title: "חגים ומועדים", description } };

export default function HolidaysPage() {
  const today = todayIso();
  const list = HOLIDAYS.map((h) => ({ h, day: nextHoliday(h.id, today) })).sort((a, b) => a.day.getTime() - b.day.getTime());
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ label: "חגים ומועדים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">חגים ומועדים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">מהחג הקרוב והלאה. לכל חג דף אחד עם כל מה שצריך.</p>
      <ul className="hol-list mt-8">
        {list.map(({ h, day }) => (
          <li key={h.id}><Link href={`/holidays/${h.id}`} className="press">
            <svg viewBox="0 0 100 100" className="k-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[h.kid.mo[0]] }} />
            <span><b>{h.he}</b><span className="text-muted">{hebrewDate(day)}, {inDays(daysTo(day, today))}</span></span>
          </Link></li>
        ))}
      </ul>
    </main>
  );
}
