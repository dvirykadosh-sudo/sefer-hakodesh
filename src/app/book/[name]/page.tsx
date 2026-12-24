import { countOf } from "@/lib/count";
import type { Metadata } from "next";
import { perakimOf } from "@/lib/perakim";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import BookClient from "@/components/library/BookClient";
import { CORPUS_LABELS, bookSections, bookUrlTitle, findBook, firstSection } from "@/lib/catalog";
import { bookFact } from "@/lib/lashon";
import { makeUrlRef, sectionLabelHe, studyHref, toHebrewNumeral } from "@/lib/refs";
import { getAllDisputes } from "@/lib/disputes-server";
import { siteUrl } from "@/lib/site";
import { PARASHOT } from "@/data/parashot";
import { bookAuthor } from "@/data/authors";
import { Suspense } from "react";
import { getIndexDescription } from "@/lib/sefaria";
import BookCover from "@/components/ui/BookCover";
import { bookMeta, codeOfEn } from "@/lib/sifrei-enrich";

/** תיאור הספר מ-Sefaria — נטען בהזרמה; בלי חיבור פשוט לא מוצג */
async function BookDescription({ title }: { title: string }) {
  const d = await getIndexDescription(title).catch(() => null);
  if (!d || (!d.he && !d.en)) return null;
  return (
    <p className="mt-3 max-w-2xl leading-relaxed" data-book-desc lang={d.he ? "he" : "en"} dir={d.he ? "rtl" : "ltr"}>
      {d.he ?? d.en} <span className="text-xs text-muted">(מתוך Sefaria)</span>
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
  const code = book.corpus === "TANAKH" ? codeOfEn(bookUrlTitle(book)) : null;
  const iyun = code ? bookMeta(code) : null;
  const items = sections.map((s) => ({ section: s, urlRef: makeUrlRef(book, s), label: sectionLabelHe(book, s), disputes: perSection[s] ?? 0 }));
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/library", label: "כל הספרים" }, { href: `/library?corpus=${book.corpus}`, label: CORPUS_LABELS[book.corpus] }, { label: book.he }]} />
      <header className="mt-6 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
        <div aria-hidden className="w-36 shrink-0 ps-1 sm:w-52">
          <BookCover he={book.he} corpus={book.corpus} group={book.group} label={CORPUS_LABELS[book.corpus]} />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-muted">
            {CORPUS_LABELS[book.corpus]} · {book.group}
          </p>
          <h1 className="font-serif text-5xl font-bold sm:text-7xl">{book.he}</h1>
          <p className="mt-2 text-lg text-muted">
            {bookFact(book)}
            {disputes.length > 0 && ` · ${countOf(disputes.length, "מחלוקות ממופות")}`}
          </p>
          <Suspense fallback={null}>
            <BookDescription title={book.en} />
          </Suspense>
          {(() => {
            const a = bookAuthor(book);
            return (
              <p className="mt-2 text-sm" data-book-author>
                <b>{a.author}</b> · <span className="text-muted">{a.era}</span>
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
          <Link href={studyHref(makeUrlRef(book, firstSection(book)))} className="press mt-5 inline-block rounded-lg bg-accent px-7 py-3 text-lg font-bold text-bg">
            קריאה מההתחלה
          </Link>
        </div>
      </header>
      {iyun && (
        <Link href={`/sifrei/${iyun.code}`} className="group mt-10 flex items-center gap-5 border-y border-line py-5" data-book-iyun>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {iyun.cover && <img src={iyun.cover} alt="" width={72} height={102} className="h-24 w-auto rounded" />}
          <span>
            <span className="block font-serif text-2xl font-bold group-hover:text-accent">ספר העיון על {book.he}</span>
            <span className="mt-1 block text-muted">מאמר אחר מאמר על כל הספר, לפי חז״ל והמפרשים. אפשר לקרוא ברצף או להוריד.</span>
          </span>
        </Link>
      )}
      {PARASHOT.some((p) => p.book === book.en) && (
        <nav aria-labelledby="parashot-h" className="mt-10" data-parashot>
          <h2 id="parashot-h" className="font-serif text-2xl font-bold">
            פרשות השבוע
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PARASHOT.filter((p) => p.book === book.en).map((p) => (
              <li key={p.en}>
                <Link
                  href={studyHref(`${bookUrlTitle(book)}.${p.start[0]}.${p.start[1]}`)}
                  className="press inline-block rounded-lg border border-line bg-surface px-3.5 py-2 font-serif hover:border-accent hover:text-accent"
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
        <nav aria-labelledby="perakim-h" className="mt-10" data-perakim-nav>
          <h2 id="perakim-h" className="font-serif text-2xl font-bold">
            פרקי המסכת
          </h2>
          <ol className="mt-3 flex flex-wrap gap-2">
            {perakimOf(book.en).map((p) => (
              <li key={p.n}>
                <Link href={studyHref(p.segment > 1 ? `${makeUrlRef(book, p.section)}.${p.segment}` : makeUrlRef(book, p.section))} className="press inline-block rounded-lg border border-line bg-surface px-3.5 py-2 font-serif hover:border-accent hover:text-accent">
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
