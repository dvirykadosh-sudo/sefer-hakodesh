import { countOf } from "@/lib/count";
import Icon from "@/components/ui/Icon";
import type { Metadata } from "next";
import { perakimOf } from "@/lib/perakim";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import BookClient from "@/components/library/BookClient";
import { CORPUS_LABELS, CORPUS_STYLE, bookSections, bookUrlTitle, findBook, firstSection } from "@/lib/catalog";
import { bookFact } from "@/lib/lashon";
import { makeUrlRef, sectionLabelHe, studyHref, toHebrewNumeral } from "@/lib/refs";
import { getAllDisputes } from "@/lib/disputes-server";
import { siteUrl } from "@/lib/site";
import { PARASHOT } from "@/data/parashot";
import { bookAuthor } from "@/data/authors";
import { Suspense } from "react";
import { getIndexDescription } from "@/lib/sefaria";

/** תיאור הספר מ-Sefaria — נטען בהזרמה; בלי חיבור פשוט לא מוצג */
async function BookDescription({ title }: { title: string }) {
  const d = await getIndexDescription(title).catch(() => null);
  if (!d || (!d.he && !d.en)) return null;
  return (
    <p className="mt-2 max-w-2xl text-sm leading-relaxed" data-book-desc lang={d.he ? "he" : "en"} dir={d.he ? "rtl" : "ltr"}>
      <Icon name="book" /> {d.he ?? d.en} <span className="text-xs text-muted">(מתוך Sefaria)</span>
    </p>
  );
}

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = findBook(decodeURIComponent((await params).name));
  if (!book) return { title: "ספר לא נמצא" };
  return {
    title: `${book.he} — תוכן עניינים`,
    description: `${book.he} (${CORPUS_LABELS[book.corpus]}): ${bookFact(book)}. תוכן עניינים, התקדמות אישית ומחלוקות ממופות.`,
    alternates: { canonical: `${siteUrl()}/book/${bookUrlTitle(book)}` },
  };
}

export default async function BookPage({ params }: Props) {
  const book = findBook(decodeURIComponent((await params).name));
  if (!book) notFound();
  const sections = bookSections(book);
  const disputes = (await getAllDisputes()).filter((d) => d.book === book.en || d.ref.startsWith(`${bookUrlTitle(book)}.`));
  const perSection: Record<string, number> = {};
  for (const d of disputes) {
    const sec = d.ref.slice(bookUrlTitle(book).length + 1);
    perSection[sec] = (perSection[sec] ?? 0) + 1;
  }
  const style = CORPUS_STYLE[book.corpus];
  const items = sections.map((s) => ({ section: s, urlRef: makeUrlRef(book, s), label: sectionLabelHe(book, s), disputes: perSection[s] ?? 0 }));
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/library", label: "כל הספרים" }, { href: `/library?corpus=${book.corpus}`, label: CORPUS_LABELS[book.corpus] }, { label: book.he }]} />
      <header className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">
            <span aria-hidden className="me-1 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: style.color }} />
            {CORPUS_LABELS[book.corpus]} · {book.group}
          </p>
          <h1 className="orn-h font-serif text-5xl font-bold">{book.he}</h1>
          <p className="mt-1 text-muted">
            {bookFact(book)}
            {disputes.length > 0 && ` · ${countOf(disputes.length, "מחלוקות ממופות")}`}
          </p>
          <Suspense fallback={null}>
            <BookDescription title={book.en} />
          </Suspense>
          {(() => {
            const a = bookAuthor(book);
            return (
              <p className="mt-1 text-sm" data-book-author>
                <Icon name="pencil" /> <b>{a.author}</b> · <span className="text-muted">{a.era}</span>
                {a.source && (
                  <>
                    {" "}
                    ·{" "}
                    <Link href={studyHref(a.source.ref)} className="text-accent underline decoration-dotted underline-offset-4">
                      המקור: {a.source.label}
                    </Link>
                  </>
                )}
              </p>
            );
          })()}
        </div>
        <Link href={studyHref(makeUrlRef(book, firstSection(book)))} className="press rounded-lg bg-accent px-6 py-2.5 font-bold text-bg shadow">
          התחלה מההתחלה ←
        </Link>
      </header>
      {PARASHOT.some((p) => p.book === book.en) && (
        <nav aria-labelledby="parashot-h" className="mt-6 rounded-3xl border border-line bg-surface p-4" data-parashot>
          <h2 id="parashot-h" className="font-serif text-xl font-bold">
            פרשות השבוע
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {PARASHOT.filter((p) => p.book === book.en).map((p) => (
              <li key={p.en}>
                <Link
                  href={studyHref(`${bookUrlTitle(book)}.${p.start[0]}.${p.start[1]}`)}
                  className="press inline-block rounded-lg border border-line px-3 py-1 text-sm hover:border-accent hover:text-accent"
                  title={`${p.start[0]}:${p.start[1]}–${p.end[0]}:${p.end[1]}`}
                >
                  {p.he}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {perakimOf(book.en).length > 1 && (
        <nav aria-labelledby="perakim-h" className="mt-6 rounded-3xl border border-line bg-surface p-4" data-perakim-nav>
          <h2 id="perakim-h" className="font-serif text-xl font-bold">
            פרקי המסכת
          </h2>
          <ol className="mt-2 flex flex-wrap gap-2">
            {perakimOf(book.en).map((p) => (
              <li key={p.n}>
                <Link href={studyHref(p.segment > 1 ? `${makeUrlRef(book, p.section)}.${p.segment}` : makeUrlRef(book, p.section))} className="press inline-block rounded-lg border border-line px-3 py-1 text-sm hover:border-accent hover:text-accent">
                  <span className="text-muted">{toHebrewNumeral(p.n)}</span> {p.he} <span className="text-xs text-muted">({sectionLabelHe(book, p.section)})</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <BookClient bookEn={book.en} bookHe={book.he} items={items} />
    </main>
  );
}
