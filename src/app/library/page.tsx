import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import BookCover from "@/components/ui/BookCover";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import LibraryIndex from "@/components/library/LibraryIndex";
import { BOOKS, CORPORA, type Corpus } from "@/lib/catalog";
import { getAllDisputes } from "@/lib/disputes-server";
import { parseUrlRef } from "@/lib/refs";

export const metadata: Metadata = { openGraph: { images: [ogPage("/library")] },
  title: "כל הספרים — אינדקס הספרייה",
  description: "כל ספרי הספרייה: תנ״ך, משנה, תלמוד בבלי וירושלמי, תוספתא, מדרש, משנה תורה, שולחן ערוך וספרי מוסר ומחשבה — לפי סדר מסורתי או אלפביתי, עם חיפוש ומועדפים.",
};

type Props = { searchParams: Promise<{ corpus?: string; q?: string }> };

export default async function LibraryPage({ searchParams }: Props) {
  const sp = await searchParams;
  const disputeCounts: Record<string, number> = {};
  for (const d of await getAllDisputes().catch(() => [])) {
    const en = parseUrlRef(d.ref)?.book?.en;
    if (en) disputeCounts[en] = (disputeCounts[en] ?? 0) + 1;
  }
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="library" y="45%" />
      <Breadcrumbs items={[{ label: "כל הספרים" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">כל הספרים</h1>
      <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">{BOOKS.length} ספרים, מבראשית ועד ספרי המוסר. לכל ספר יש תוכן עניינים, המפרשים שלו והמקום שבו עצרתם.</p>
      <LibraryIndex initialCorpus={CORPORA.includes(sp.corpus as Corpus) ? (sp.corpus as Corpus) : null} initialQ={(sp.q ?? "").slice(0, 40)} disputeCounts={disputeCounts} />
      <section className="mt-16">
        <h2 className="font-serif text-4xl font-bold">ספרים לפי פרשה ולפי סדר התפילה</h2>
        <ul className="sd-shelf mt-5">
          {([["/texts/chafetz-chaim", "חפץ חיים", "CHAFETZCHAIM", "MACHSHAVA"], ["/texts/ben-ish-hai", "בן איש חי", "BENISHHAI", "HALAKHA"], ["/texts/sifra", "ספרא", undefined, "MIDRASH"], ["/texts/haggadah", "הגדה של פסח", "HAGGADAH", "MACHSHAVA"], ["/siddur", "סידור עדות המזרח", "SIDDUR", "MACHSHAVA"], ["/machzor", "מחזור וסליחות", "MACHZOR", "MACHSHAVA"]] as [string, string, string | undefined, Corpus][]).map(([href, he, en, corpus]) => (
            <li key={href}><Link href={href} className="group block text-center"><BookCover en={en} he={he} corpus={corpus} group={en ? "" : "מדרשי הלכה"} className="!w-28 sm:!w-32" /><span className="mt-3 block text-balance font-serif text-lg font-bold group-hover:text-accent">{he}</span></Link></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
