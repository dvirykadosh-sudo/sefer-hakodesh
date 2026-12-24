import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import LibraryIndex from "@/components/library/LibraryIndex";
import { CORPORA, type Corpus } from "@/lib/catalog";
import { getAllDisputes } from "@/lib/disputes-server";
import { parseUrlRef } from "@/lib/refs";

export const metadata: Metadata = {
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
      <Breadcrumbs items={[{ label: "כל הספרים" }]} />
      <h1 className="orn-h animate-fade-up font-serif text-4xl font-bold">📚 כל הספרים</h1>
      <p className="mt-1 text-muted">אינדקס הספרייה — כל ספר עם תוכן עניינים, התקדמות אישית ומחלוקות.</p>
      <LibraryIndex initialCorpus={CORPORA.includes(sp.corpus as Corpus) ? (sp.corpus as Corpus) : null} initialQ={(sp.q ?? "").slice(0, 40)} disputeCounts={disputeCounts} />
    </main>
  );
}
