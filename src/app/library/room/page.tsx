import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import LibraryRoom from "@/components/library/LibraryRoom";
import TopHead from "@/components/ui/TopHead";
import { BOOKS, bookSize, bookUrlTitle, CORPORA, CORPUS_DEEP, CORPUS_LABELS } from "@/lib/catalog";

const description = "הולכים בין הארונות, פונים לתחום ושולפים ספר.";
export const metadata: Metadata = { title: "חדר הספרייה", description, openGraph: { title: "חדר הספרייה", description, images: [ogPage("/library/room")] } };
export default function RoomPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <TopHead t="חדר הספרייה" d={description} up={{ href: "/library", label: "כל הספרים" }} />
      <div className="mt-6"><LibraryRoom cabs={CORPORA.map((c) => { const l = BOOKS.filter((b) => b.corpus === c); return { id: c, he: CORPUS_LABELS[c], n: l.length, color: CORPUS_DEEP[c], books: l.slice(0, 40).map((b) => ({ he: b.he.replace(/^(תוספתא|רמב״ם הלכות) /, ""), href: `/book/${bookUrlTitle(b)}`, w: Math.round(26 + Math.min(14, Math.sqrt(bookSize(b)))) })) }; })} /></div>
    </main>
  );
}
