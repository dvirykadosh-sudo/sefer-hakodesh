import SAYINGS from "@/data/sayings.json";
import { ART } from "@/data/kid-art";
import { artOf } from "@/lib/kid-words";
import { verseRef } from "@/lib/tanakh-local";
import { bookPlace, bookWhen, relatedBooks } from "@/lib/book-when";
import BookFlip from "@/components/library/BookFlip";
import PageScene, { BOOK_SCENE, SEDER_SCENE, type SceneName } from "@/components/ui/PageScene";
import { countOf } from "@/lib/count";
import type { Metadata } from "next";
import { perakimOf } from "@/lib/perakim";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import BookClient from "@/components/library/BookClient";
import { BOOKS, CORPUS_LABELS, bookSections, bookUrlTitle, findBook, firstSection } from "@/lib/catalog";
import { bookFact } from "@/lib/lashon";
import { makeUrlRef, sectionLabelHe, studyHref, toHebrewNumeral, safeDecode } from "@/lib/refs";
import { getAllDisputes } from "@/lib/disputes-server";
import { siteUrl } from "@/lib/site";
import { PARASHOT } from "@/data/parashot";
import { bookAuthor } from "@/data/authors";
import { Suspense } from "react";
import { getIndexDescription } from "@/lib/sefaria";
import BookCover from "@/components/ui/BookCover";
import { getIndex } from "@/lib/sifrei";
import JsonLd from "@/components/ui/JsonLd";
import { ogImage } from "@/lib/og";
import CoverZoom from "@/components/ui/CoverZoom";
import { coverOf, smallCover } from "@/lib/covers";
import { bookBriefs } from "@/lib/briefs";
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

const TORAH = ["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"];
const TORAH_SCENE: SceneName[] = ["garden", "sea", "heichal", "tents", "p-devarim"];
const CORPUS_SCENE: Record<string, SceneName> = { MIDRASH: "beit-midrash", HALAKHA: "desk", MACHSHAVA: "light-book", BAVLI: "beit-midrash", YERUSHALMI: "beit-midrash", TOSEFTA: "study-room" };

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = findBook(safeDecode((await params).name));
  if (!book) return { title: "ספר לא נמצא" };
  return {
    title: `${book.he} — תוכן עניינים`,
    openGraph: { title: book.he, images: [ogImage(`cov-${coverOf(book.en)?.code}`, book.corpus.toLowerCase())] },
    description: `${book.he} (${CORPUS_LABELS[book.corpus]}): ${bookFact(book)}. תוכן עניינים, התקדמות אישית ומחלוקות ממופות.`,
    alternates: { canonical: `${siteUrl()}/book/${bookUrlTitle(book)}` },
  };
}

export default async function BookPage({ params }: Props) {
  const book = findBook(safeDecode((await params).name));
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
  const iyunIndex = getIndex()?.sections.flatMap((x) => x.books).find((x) => x.code === code);
  const art = coverOf(book.en);
  const same = BOOKS.filter((b) => b.corpus === book.corpus);
  const pos = same.findIndex((b) => b.en === book.en);
  // עובי הספר לפי מספר הפרקים או העמודים
  const thick = Math.round(6 + Math.min(12, Math.sqrt(sections.length)));
  const torah = TORAH.indexOf(book.en), briefs = book.corpus === "TANAKH" ? bookBriefs(book.en) : [];
  // ציור לכל פרק: חפץ שמוזכר בתקציר הפרק, ולא אותו ציור פעמיים ברצף
  let prev = "";
  const items = sections.map((s, i) => {
    const b = briefs[i], seen = b ? [...new Set(`${b.s} ${b.q}`.split(/\s+/).map(artOf).filter((x): x is string => !!x))] : [], art = seen.find((x) => x !== prev) ?? seen[0] ?? (briefs.length ? "scroll" in ART ? "scroll" : "book" : undefined);
    prev = art ?? "";
    return { section: s, urlRef: makeUrlRef(book, s), label: sectionLabelHe(book, s), disputes: perSection[s] ?? 0, art };
  });
  const used = [...new Set(items.map((i) => i.art).filter((x): x is string => !!x))];
  const quotes = (SAYINGS as { p: string; r: string; m: string }[]).filter((q) => q.r.startsWith(`${bookUrlTitle(book)}.`)).slice(0, 9);
  const related = relatedBooks(book, BOOKS);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="bk-scene"><PageScene name={BOOK_SCENE[book.en] ?? SEDER_SCENE[book.group] ?? (torah >= 0 ? TORAH_SCENE[torah] : CORPUS_SCENE[book.corpus] ?? "library")} /></div>
      <Breadcrumbs items={[{ href: "/library", label: "כל הספרים" }, { href: `/library?corpus=${book.corpus}`, label: CORPUS_LABELS[book.corpus] }, { label: book.he }]} />
      <header className="mt-6 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
        <BookFlip he={book.he} refs={items.map((i) => i.urlRef)} rows={([["חיבר", bookAuthor(book).author], ["נכתב", bookWhen(book).label], ["מקום", bookPlace(book)], ["היקף", bookFact(book)]] as [string, string | null][]).filter((r): r is [string, string] => !!r[1])}>
        {art ? (
          <CoverZoom src={art.large} he={book.he} className="w-44 shrink-0 ps-2 sm:w-64">
            <div data-hero-cover><BookCover en={book.en} he={book.he} corpus={book.corpus} size="large" thick={thick} /></div>
          </CoverZoom>
        ) : (
          <div aria-hidden className="w-44 shrink-0 ps-2 sm:w-64">
            <BookCover en={book.en} he={book.he} corpus={book.corpus} group={book.group} size="large" label={CORPUS_LABELS[book.corpus]} thick={thick} />
          </div>
        )}
        </BookFlip>
        <div className="min-w-0">
          <p className="font-semibold text-muted">
            {CORPUS_LABELS[book.corpus]} · {book.group}
          </p>
          <h1 className="font-serif text-5xl font-bold sm:text-7xl">{book.he}</h1>
          <Link href={`/hold/${bookUrlTitle(book)}`} className="btn btn-3 no-print -ms-2" data-hold>להחזיק את הספר ביד</Link>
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
      {book.corpus === "TANAKH" && bookBriefs(book.en).some(Boolean) && <nav aria-label="היכרות עם הספר" className="mt-8 flex flex-wrap gap-3">{[[`/summary/${bookUrlTitle(book)}`, "תקציר לכל פרק"], [`/characters?b=${encodeURIComponent(book.en)}`, "האישים בספר"], [`/bank?b=${encodeURIComponent(book.en)}`, "שאלות על הספר"]].map(([h, t]) => <Link key={h} href={h} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-5 text-lg hover:border-accent">{t}</Link>)}</nav>}
      {book.corpus === "MISHNAH" && <p className="mt-8"><Link href={`/mishnah/${bookUrlTitle(book)}`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-5 text-lg hover:border-accent">מבוא למסכת ותקציר לכל פרק</Link></p>}
      {iyun && (
        <Link href={`/sifrei/${iyun.code}`} className="group mt-10 flex items-center gap-5 border-y border-line py-5" data-book-iyun>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {iyun.cover && <img src={smallCover(iyun.cover)} alt="" width={72} height={102} className="h-24 w-auto rounded" />}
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
          <ul className="mt-5 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-6">
            {PARASHOT.filter((p) => p.book === book.en).map((p, i) => {
              const id = iyunIndex?.parashot?.[i]?.id;
              return (
                <li key={p.en}>
                  <Link href={studyHref(`${bookUrlTitle(book)}.${p.start[0]}.${p.start[1]}`)} className="cov cov-p group block text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {id && <img src={`/covers/${code}-${id}-s.webp`} alt="" width={320} height={480} loading="lazy" />}
                    <span className="mt-2 block font-serif text-lg font-bold group-hover:text-accent">{p.he}</span>
                    <span className="text-sm text-muted">{toHebrewNumeral(p.start[0])} {toHebrewNumeral(p.start[1])}</span>
                  </Link>
                </li>
              );
            })}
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
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Book", name: book.he, inLanguage: "he", url: `${siteUrl()}/book/${bookUrlTitle(book)}`, author: { "@type": "Person", name: bookAuthor(book).author }, ...(art ? { image: `${siteUrl()}${art.large}` } : {}) }} />
      <BookClient bookEn={book.en} bookHe={book.he} items={items} />
      {used.length > 0 && <svg width="0" height="0" className="absolute" aria-hidden>{used.map((k) => <symbol key={k} id={`k-${k}`} viewBox="0 0 100 100" dangerouslySetInnerHTML={{ __html: ART[k] }} />)}</svg>}
      {quotes.length > 0 && <section className="mt-14" aria-labelledby="bk-q"><h2 id="bk-q" className="font-serif text-3xl font-bold">מן הספר</h2><ul className="qw">{quotes.map((q) => <li key={q.r}><Link href={studyHref(q.r)}><b>{q.p}</b><span>{q.m}</span><small>{verseRef(q.r)}</small></Link></li>)}</ul></section>}
      {related.length > 0 && <nav aria-labelledby="bk-rel" className="mt-14"><h2 id="bk-rel" className="font-serif text-3xl font-bold">ספרים קרובים</h2><ul className="bch" data-related={related.length}>{related.map((b) => <li key={b.en}><Link href={`/book/${bookUrlTitle(b)}`}><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /><b>{b.he}</b><small>{CORPUS_LABELS[b.corpus]}</small></Link></li>)}</ul></nav>}
      <nav aria-label="ספרים סמוכים" className="mt-14 grid grid-cols-2 gap-4 border-t border-line pt-8 font-serif text-xl font-bold" data-near-books>
        {[same[pos - 1], same[pos + 1]].map((b, i) =>
          b ? (
            <Link key={b.en} href={`/book/${bookUrlTitle(b)}`} className={`flex items-center gap-4 hover:text-accent ${i ? "flex-row-reverse text-end" : ""}`}>
              <span aria-hidden className="mini-cover"><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /></span>
              <span><span className="block font-sans text-sm font-normal text-muted">{i ? "הספר הבא" : "הספר הקודם"}</span>{b.he}</span>
            </Link>
          ) : (
            <span key={i} />
          ),
        )}
      </nav>
    </main>
  );
}
