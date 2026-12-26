import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import BookCover from "@/components/ui/BookCover";
import OfflineBookButton from "@/components/pwa/OfflineBookButton";
import SiddurNow from "@/components/siddur/SiddurNow";
import { MACHZORIM } from "@/lib/machzor-books";
import { getSiddur } from "@/lib/siddur";

export const metadata: Metadata = { openGraph: { images: [ogPage("/siddur")] }, title: "סידור עדות המזרח", description: "סידור מלא ומנוקד בנוסח עדות המזרח: התפילה שזמנה עכשיו, תוספות לפי היום, זמני היום, ברכות ומצפן." };

const SETS: [string, string[]][] = [
  ["יום חול", ["preparatory-prayers", "the-midnight-rite", "weekday-shacharit", "additions-for-shacharit", "weekday-mincha", "weekday-arvit", "bedtime-shema"]],
  ["שבת", ["shabbat-candle-lighting", "song-of-songs", "kabbalat-shabbat", "shabbat-arvit", "shabbat-evening", "shabbat-shacharit", "shabbat-mussaf", "daytime-meal", "shabbat-mincha", "third-meal", "havdalah", "mishna-study-for-shabbat"]],
  ["מועדים", ["rosh-hodesh", "prayers-for-three-festivals", "hanukkah", "purim", "nissan", "counting-of-the-omer", "blessing-of-the-moon", "fast-days-and-mourning"]],
  ["ברכות", ["post-meal-blessing", "al-hamihya", "blessings-on-enjoyments", "assorted-blessings-and-prayers"]],
];

export default function SiddurPage() {
  const { groups } = getSiddur();
  const names = Object.fromEntries(groups.map((g) => [g.id, g.he]));
  const rest = groups.map((g) => g.id).filter((id) => !SETS.some(([, l]) => l.includes(id)));
  const quick = groups.find((g) => g.id === "assorted-blessings-and-prayers")?.parts ?? [];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: "סידור עדות המזרח" }]} />
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-center gap-6">
          <BookCover en="SIDDUR" he="סידור עדות המזרח" corpus="MACHSHAVA" group="תפילה וברכות" size="large" className="!w-28 shrink-0 sm:!w-40" />
          <h1 className="font-serif text-5xl font-bold sm:text-7xl">סידור עדות המזרח</h1>
        </div>
        <form action="/siddur/search" role="search" className="flex w-full gap-2 sm:w-auto">
          <input name="q" type="search" required minLength={2} placeholder="חיפוש בסידור ובמחזור" aria-label="חיפוש בסידור ובמחזור" className="min-h-12 min-w-0 flex-1 rounded-lg border px-4 text-lg" />
          <button className="press rounded-lg bg-accent px-6 font-semibold text-bg">חיפוש</button>
        </form>
      </div>
      <div className="mt-10"><SiddurNow names={names} /></div>
      <section className="mt-14">
        <h2 className="font-serif text-4xl font-bold">מחזור ומועדים</h2>
        <ul className="sd-shelf mt-5">
          {[...MACHZORIM.map((b) => [`/machzor/${b.id}`, b.he, b.cover]), ["/texts/haggadah", "הגדה של פסח", "HAGGADAH"]].map(([href, he, en]) => (
            <li key={href}><Link href={href} className="group block text-center"><BookCover en={en} he={he} corpus="MACHSHAVA" group="נוסח עדות המזרח" className="!w-28 sm:!w-32" /><span className="mt-3 block text-balance font-serif text-lg font-bold group-hover:text-accent">{he}</span></Link></li>
          ))}
        </ul>
      </section>
      <nav aria-label="ברכות מהירות" className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
        {[["/siddur/post-meal-blessing", "ברכת המזון"], ["/siddur/al-hamihya", "מעין שלוש"], ["/siddur/blessings-on-enjoyments", "ברכות הנהנין"], ["/compass", "מצפן לתפילה"]].map(([href, t]) => (
          <Link key={href} href={href} className="bg-surface px-4 py-7 text-center font-serif text-2xl font-bold hover:text-accent">{t}</Link>
        ))}
      </nav>
      {[...SETS, ...(rest.length ? [["עוד", rest] as [string, string[]]] : [])].map(([t, ids]) => (
        <section key={t} className="mt-16">
          <h2 className="font-serif text-4xl font-bold">{t}</h2>
          <ul className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {ids.filter((id) => names[id]).map((id) => (
              <li key={id} className="border-b border-line"><Link href={`/siddur/${id}`} className="flex min-h-14 items-center justify-between gap-3 hover:text-accent"><span className="font-serif text-xl font-bold">{names[id]}</span><span className="text-sm text-muted">{groups.find((g) => g.id === id)!.parts.length > 1 ? `${groups.find((g) => g.id === id)!.parts.length} חלקים` : ""}</span></Link></li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-16"><OfflineBookButton bookHe="הסידור" pages={[["/siddur", "סידור עדות המזרח"], ...groups.map((g): [string, string] => [`/siddur/${g.id}`, `סידור: ${g.he}`])]} /></p>
      {quick.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-4xl font-bold">ברכות ותפילות שונות</h2>
          <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-1">{quick.map((p) => <li key={p.id}><Link href={`/siddur/assorted-blessings-and-prayers#${p.id}`} prefetch={false} className="inline-block py-2 font-serif text-lg hover:text-accent">{p.he}</Link></li>)}</ul>
        </section>
      )}
    </main>
  );
}
