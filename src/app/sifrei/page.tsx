import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { smallCover } from "@/lib/covers";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DailyUnit from "@/components/sifrei/DailyUnit";
import BackupReading from "@/components/sifrei/BackupReading";
import ContinueReading from "@/components/sifrei/ContinueReading";
import Shelf3D from "@/components/sifrei/Shelf3D";
import BookOfWeek from "@/components/sifrei/BookOfWeek";
import Dedication from "@/components/sifrei/Dedication";
import { chapterList, getBook, getIndex } from "@/lib/sifrei";
import { bookMeta, essayHref, getEssays, unitTitle } from "@/lib/sifrei-enrich";
import { itemOfDay } from "@/lib/extras";
import { weekParasha } from "@/lib/week-parasha";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei")] },
  title: "ספרי הקודש: כל התנ״ך בעיון",
  description: "ספרי עיון על כל התנ״ך: פתיחה, מאמרים על פי חז״ל והמפרשים, ״המסר״ וסיכום לכל פרק; חומשי התורה לפי פרשה או לפי פרק.",
};
// נבנה מראש ומתחדש ברקע, ולכן נפתח מיד גם כשהשרת עמוס
export const revalidate = 1800;

export default async function SifreiPage() {
  await perRequest();
  const idx = getIndex();
  if (!idx) return <main className="mx-auto max-w-4xl px-4 py-12 text-center">הספרים עדיין לא נטענו. יש להריץ <code>node scripts/build-library.mjs</code>.</main>;
  const { essays, themes } = getEssays();
  const day = itemOfDay(essays.filter((e) => e.m && e.w > 300));
  const week = await weekParasha();
  const byTheme = Object.entries(themes).map(([id, he]) => ({ id, he, n: essays.filter((e) => e.th === id).length }));
  return (
    <main>
      <BookOfWeek books={idx.sections.flatMap((s) => s.books.map((b) => ({ code: b.code, he: b.he, cover: b.cover, sec: s.id })))} />
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <Breadcrumbs items={[{ label: "ספרי הקודש" }]} />
        <header className="grid items-end gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h1 className="font-serif text-6xl font-bold sm:text-7xl">ספרי הקודש</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
              ספר עיון על כל אחד מספרי התנ״ך. לכל פרק פתיחה, מאמרים על פי חז״ל והמפרשים והמסר שלו. את חמשת החומשים אפשר לקרוא לפי פרשה או לפי פרק.
            </p>
            <Link href="/tanakh" className="press mt-5 inline-flex min-h-12 items-center rounded-lg border border-line bg-surface px-6 font-semibold hover:border-accent">לבחור ספר ופרק</Link>
            <p className="mt-2 text-sm text-muted" data-sifrei-stats>
              {essays.length.toLocaleString("he-IL")} מאמרים, {idx.totalChapters.toLocaleString("he-IL")} פרקים ופרשות, {idx.totalWords.toLocaleString("he-IL")} מילים
            </p>
          </div>
          <form action="/sifrei/search" className="flex gap-2" role="search">
            <input name="q" type="search" required minLength={2} placeholder="חיפוש בתוך הספרים" aria-label="חיפוש בתוך הספרים" className="min-h-12 min-w-0 flex-1 rounded-lg border border-line bg-surface px-4 text-lg outline-none focus:border-accent" />
            <button className="press rounded-lg bg-accent px-6 font-semibold text-bg">חיפוש</button>
          </form>
        </header>
      </div>

      <div className="mt-12 overflow-hidden">
        <Shelf3D sections={idx.sections} />
      </div>

      <div className="mx-auto max-w-6xl px-4">
        <ContinueReading />
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {week && (
            <Link href={`/sifrei/${week.code}/${week.p.id}`} className="group flex gap-4" data-week-parasha>
              {week.p.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={smallCover(week.p.cover)} alt="" width={128} height={192} className="h-48 w-32 rounded-sm object-cover shadow-xl" />
              )}
              <span>
                <span className="text-sm text-muted">פרשת השבוע</span>
                <span className="mt-1 block font-serif text-3xl font-bold group-hover:text-accent">{week.p.he}</span>
                <span className="text-muted">בספר {week.he}</span>
              </span>
            </Link>
          )}
          <DailyUnit />
          {day && (
            <Link href={essayHref(day)} className="group block" data-daily-essay>
              <span className="text-sm text-muted">מאמר היום, {bookMeta(day.c)?.he} {unitTitle(day.c, day.u)}</span>
              <span className="mt-1 block font-serif text-2xl font-bold group-hover:text-accent">{day.t}</span>
              <span className="mt-2 line-clamp-3 block leading-relaxed text-muted">{day.m}</span>
            </Link>
          )}
        </div>

        <section className="mt-20" aria-labelledby="s-th">
          <h2 id="s-th" className="font-serif text-4xl font-bold">לפי נושא</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-8 sm:grid-cols-3 lg:grid-cols-4">
            {byTheme.map((t) => (
              <li key={t.id} className="border-b border-line">
                <Link href={`/sifrei/essays?theme=${t.id}`} className="flex min-h-13 items-center justify-between gap-2 hover:text-accent"><span className="font-serif text-lg font-bold">{t.he}</span><span className="text-sm text-muted">{t.n}</span></Link>
              </li>
            ))}
          </ul>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-semibold text-accent">
            {[["/tanakh", "לפי ספר ופרק"], ["/library/covers", "קיר הכריכות"], ["/sifrei/essays", "מפתח כל המאמרים"], ["/sifrei/mefarshim", "מפתח המפרשים"], ["/sifrei/msarim", "המסרים של כל התנ״ך"], ["/sifrei/marks", "הסימונים וההערות שלי"], ["/sifrei/pdf", "הורדת הספרים כ-PDF"], ["/sifrei/random", "פרק אקראי"]].map(([href, t]) => (
              <li key={href}><Link href={href} prefetch={false} className="inline-block py-2 underline-offset-4 hover:underline">{t}</Link></li>
            ))}
          </ul>
        </section>

        {idx.sections.map((s) => (
          <section key={s.id} className="mt-20">
            <h2 id={`sec-${s.id}`} className="font-serif text-4xl font-bold">{s.he}</h2>
            <ul className="mt-6 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
              {s.books.map((b) => (
                <li key={b.code}>
                  <Link href={`/sifrei/${b.code}`} className="cov group block">
                    {b.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={smallCover(b.cover)} alt="" width={520} height={735} loading="lazy" />
                    ) : (
                      <span className="grid aspect-[520/735] place-items-center bg-surface-2 font-serif text-3xl font-bold">{b.he}</span>
                    )}
                    <span className="mt-3 block font-serif text-lg font-bold group-hover:text-accent">{b.he}</span>
                    <span className="text-sm text-muted">{b.parashot ? `${b.parashot.length} פרשות, ${chapterList(getBook(b.code)!).length} פרקים` : b.count === 1 ? "פרק אחד" : `${b.count} פרקים`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <BackupReading />
        <Dedication />
      </div>
    </main>
  );
}
