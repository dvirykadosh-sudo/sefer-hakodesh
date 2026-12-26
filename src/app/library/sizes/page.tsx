import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import BookSizes from "@/components/library/BookSizes";
import TopHead from "@/components/ui/TopHead";
import { bookMinutes } from "@/lib/book-when";
import { BOOKS, bookSections, bookUrlTitle, CORPUS_DEEP, sectionNounPlural } from "@/lib/catalog";
import { countOf } from "@/lib/count";

const description = "מניחים ספרים זה על זה ורואים מי ארוך ממי.";
export const metadata: Metadata = { title: "עובי הספרים", description, openGraph: { title: "עובי הספרים", description, images: [ogPage("/library/sizes")] } };
const LAB: Record<string, string> = { MISHNAH: "משנה ", YERUSHALMI: "ירושלמי " };
export default function SizesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="עובי הספרים" d={description} up={{ href: "/library", label: "כל הספרים" }} />
      <div className="mt-8"><BookSizes all={BOOKS.map((b) => { const n = bookSections(b).length; return { he: `${LAB[b.corpus] ?? ""}${b.he}`, href: `/book/${bookUrlTitle(b)}`, min: bookMinutes(b, n), units: countOf(n, sectionNounPlural(b)), color: CORPUS_DEEP[b.corpus] }; })} /></div>
    </main>
  );
}
