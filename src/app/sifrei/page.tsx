import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import GoldDust from "@/components/motion/GoldDust";
import Parallax from "@/components/motion/Parallax";
import Reveal from "@/components/motion/Reveal";
import Tilt3D from "@/components/motion/Tilt3D";
import DailyUnit from "@/components/sifrei/DailyUnit";
import BackupReading from "@/components/sifrei/BackupReading";
import ContinueReading from "@/components/sifrei/ContinueReading";
import { getIndex } from "@/lib/sifrei";

export const metadata: Metadata = {
  title: "ספרי הקודש — כל התנ״ך בעיון",
  description: "ספרי עיון על כל התנ״ך: פתיחה, מאמרים על פי חז״ל והמפרשים, ״המסר״ וסיכום לכל פרק; חומשי התורה לפי פרשות.",
};

export default function SifreiPage() {
  const idx = getIndex();
  if (!idx) return <main className="mx-auto max-w-4xl px-4 py-12 text-center">הספרים עדיין לא נטענו. יש להריץ <code>node scripts/build-library.mjs</code>.</main>;
  const hours = Math.round(idx.totalWords / 200 / 60);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: "ספרי הקודש" }]} />
      <header className="relative mt-3">
        <Parallax speed={0.18} className="pointer-events-none absolute inset-x-0 -top-6 h-72"><GoldDust /></Parallax>
        <h1 className="orn-h animate-fade-up font-serif text-5xl font-bold">ספרי הקודש</h1>
        <p className="mt-2 max-w-3xl text-lg leading-relaxed text-muted">
          סדרת ספרי עיון על כל התנ״ך — לכל פרק פתיחה, מאמרים על פי חז״ל והמפרשים, ״המסר״ וסיכום. חמשת חומשי התורה מחולקים לפרשות השבוע.
        </p>
        <p className="mt-1 text-sm text-muted" data-sifrei-stats>
          {idx.totalChapters.toLocaleString("he-IL")} פרקים ופרשות · כ-{idx.totalWords.toLocaleString("he-IL")} מילים (כ-{hours.toLocaleString("he-IL")} שעות קריאה)
        </p>
        <p className="mt-3"><Link href="/sifrei/pdf" className="press inline-block rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">📄 הורדת כל הספרים כ-PDF</Link> <Link href="/sifrei/random" prefetch={false} className="press ms-2 inline-block rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">🎲 פרק אקראי</Link></p>
        <DailyUnit />
        <ContinueReading />
        <BackupReading />
        <form action="/sifrei/search" className="mt-4 flex max-w-xl gap-2" role="search">
          <input name="q" type="search" required minLength={2} placeholder="חיפוש בתוך הספרים…" aria-label="חיפוש בתוך הספרים" className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 font-serif text-lg outline-none focus:border-accent" />
          <button className="press rounded-2xl border-2 border-accent bg-accent-soft px-5 font-bold text-accent">חפש</button>
        </form>
      </header>
      {idx.sections.map((s) => (
        <Reveal as="section" key={s.id} className="mt-10">
          <h2 id={`sec-${s.id}`} className="orn-h font-serif text-3xl font-bold">{s.he}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {s.books.map((b) => (
              <li key={b.code}>
                <Tilt3D>
                <Link href={`/sifrei/${b.code}`} className="press group block overflow-hidden rounded-2xl border-2 border-line bg-surface transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
                  {b.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.cover} alt={`כריכת ספר ${b.he}`} width={520} height={735} loading="lazy" className="aspect-[520/735] w-full object-cover" />
                  ) : (
                    <div className="grid aspect-[520/735] place-items-center bg-surface-2 font-serif text-3xl font-bold">{b.he}</div>
                  )}
                  <div className="px-3 py-2">
                    <div className="font-serif text-xl font-bold">{b.he}</div>
                    <div className="text-xs text-muted">{b.parashot ? `${b.parashot.length} פרשות` : `${b.count} פרקים`} · {Math.max(1, Math.round(b.words / 200))} דק׳ קריאה</div>
                  </div>
                </Link>
                </Tilt3D>
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </main>
  );
}
