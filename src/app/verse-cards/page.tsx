import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import VerseCards from "@/components/tools/VerseCards";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { softName } from "@/lib/puzzles";
import { CARD_SETS, cardVerse } from "@/lib/tanakh-sets";

const description = "פתקים לתיק הילד וסימניות לספר, עם פסוק מן התנ״ך ומילה אישית. מדפיסים וגוזרים.";
export const metadata: Metadata = { title: "פתקים וסימניות", description, openGraph: { title: "פתקים וסימניות", description, images: [ogPage("/verse-cards")] } };
export default function VerseCardsPage() {
  const sets = CARD_SETS.map((s) => ({ id: s.id, t: s.t, v: s.v.flatMap((x) => { const p = cardVerse(x); return p ? [{ he: p.he, x: softName(p.verses[0].t.replace(/[\u0591-\u05af\u05bd\u05c0]/g, "").replace(/׃$/, "")) }] : []; }) }));
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ label: "פתקים וסימניות" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">פתקים וסימניות</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">שמונה פתקים לתיק של הילד, או ארבע סימניות לספר, בדף אחד. בוחרים נושא, מוסיפים מילה אישית, מדפיסים וגוזרים.</p></div>
      <VerseCards sets={sets} />
    </main>
  );
}
