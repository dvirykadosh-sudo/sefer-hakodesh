import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import QuizClient from "@/components/disputes/QuizClient";
import { getAllDisputes } from "@/lib/disputes-server";
import { SageBook } from "@/components/disputes/DisputeArt";
import { parseUrlRef } from "@/lib/refs";

export const metadata: Metadata = { openGraph: { images: [ogPage("/disputes/quiz")] }, title: "חידון: מי אמר?", description: "חידון ממפת המחלוקות — שיטה אחת, ארבעה מפרשים: מי אמר אותה?" };

export default async function QuizPage({ searchParams }: { searchParams: Promise<{ book?: string }> }) {
  const { book } = await searchParams;
  const all = await getAllDisputes();
  const books = new Map<string, { he: string; n: number }>();
  for (const d of all) {
    const b = parseUrlRef(d.ref)?.book;
    if (b) books.set(b.en, { he: b.he, n: (books.get(b.en)?.n ?? 0) + 1 });
  }
  const chosen = book && books.has(book) ? book : null;
  const pool = chosen ? all.filter((d) => parseUrlRef(d.ref)?.book?.en === chosen) : all;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/disputes", label: "מפת המחלוקות" }, { label: "חידון" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">מי אמר?{chosen && <span className="text-2xl"> — {books.get(chosen)!.he}</span>}</h1>
      <p className="mt-1 text-muted">
        שיטה מתוך מחלוקת ממופה — בחרו מי מהמפרשים אמר אותה. השאלות מבוססות על {pool.length} {chosen ? `המחלוקות ב${books.get(chosen)!.he}` : "המחלוקות המאומתות"}.
      </p>
      <nav aria-label="חידון לפי ספר" className="mt-3 flex flex-wrap gap-1.5 text-sm" data-quiz-books>
        <Link href="/disputes/quiz" aria-current={!chosen ? "page" : undefined} className={`press rounded-lg border px-3 py-0.5 ${!chosen ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
          כל הספרים
        </Link>
        {[...books.entries()].map(([en, b]) => (
          <Link key={en} href={`/disputes/quiz?book=${encodeURIComponent(en)}`} aria-current={chosen === en ? "page" : undefined} className={`press rounded-lg border px-3 py-0.5 ${chosen === en ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
            {b.he} ({b.n})
          </Link>
        ))}
      </nav>
      <QuizClient key={chosen ?? "all"} disputes={pool} books={Object.fromEntries(all.flatMap((d) => d.positions.flatMap((p) => p.holders)).map((h) => [h.slug, <SageBook key={h.slug} slug={h.slug} name={h.nameHe} mini />]))} />
      <p className="mt-6 text-center text-sm">
        <Link href="/disputes/cards" className="text-accent underline">
          כרטיסיות זיכרון מהמחלוקות ←
        </Link>
      </p>
    </main>
  );
}
