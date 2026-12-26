import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import StarMap from "@/components/library/StarMap";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { bookSections, sectionNounPlural, bookSize, BOOKS, bookUrlTitle, CORPORA, CORPUS_LABELS } from "@/lib/catalog";
import { countOf } from "@/lib/count";

const description = "כל כוכב הוא ספר. מתקרבים, נוגעים ונכנסים.";
export const metadata: Metadata = { title: "מפת הכוכבים של הספרייה", description, openGraph: { title: "מפת הכוכבים של הספרייה", description, images: [ogPage("/library/stars")] } };
export default function StarsPage() {
  const max = Math.max(...BOOKS.map((b) => Math.sqrt(bookSize(b))));
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/library", label: "כל הספרים" }, { label: "מפת הכוכבים" }]} />
      <h1 className="mt-4 font-serif text-5xl font-bold sm:text-7xl">שמי הספרייה</h1><p className="mt-3 text-lg text-muted">{BOOKS.length} ספרים, {description} ספר ארוך הוא כוכב גדול.</p>
      <div className="mt-6"><StarMap groups={CORPORA.map((c) => CORPUS_LABELS[c])} stars={BOOKS.map((b) => ({ en: b.en, he: b.he, href: `/book/${bookUrlTitle(b)}`, g: CORPORA.indexOf(b.corpus), size: Math.sqrt(bookSize(b)) / max, units: countOf(bookSections(b).length, sectionNounPlural(b)) }))} /></div>
      <p className="mt-4"><Link href="/library" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">לרשימת הספרים</Link></p>
    </main>
  );
}
