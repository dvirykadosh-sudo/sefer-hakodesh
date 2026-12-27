import { PARASHA_IDS } from "@/lib/parasha-ids";
import { coverOf } from "@/lib/covers";
import FlipNumber from "@/components/ui/FlipNumber";
import TorahInitial from "./TorahInitial";
import PageScene, { BOOK_SCENE, PARASHA_SCENE, SEDER_SCENE, type SceneName } from "@/components/ui/PageScene";
import { PARASHOT, parashaOf } from "@/data/parashot";
import CHAPTERS from "@/data/chapter-scenes.json";
import { CORPUS_DEEP, type Book } from "@/lib/catalog";

/** נוף לפי המקום שהפרק מדבר בו (scripts/gen-chapter-scenes.ts) */
const placeScene = (en: string, ch: number) => ((CHAPTERS as Record<string, string>)[en]?.split(",")[ch - 1] || undefined) as SceneName | undefined;

/** הציור של הפרק: לפי הפרשה, הספר או הסדר */
export function chapterScene(book: Book | undefined, chapter: number | null): SceneName {
  if (!book) return "beit-midrash";
  const p = chapter ? parashaOf(book.en, chapter) : null, place = chapter ? placeScene(book.en, chapter) : undefined;
  // פרק ראשון של ספר נפתח בציור של הספר, ופרק שבו מתחילה פרשה בציור של הפרשה
  if (place && chapter !== 1 && !(p && chapter && parashaOf(book.en, chapter - 1) !== p)) return place;
  return (p && PARASHA_SCENE[PARASHA_IDS[PARASHOT.indexOf(p)]]) || BOOK_SCENE[book.en] || Object.entries(SEDER_SCENE).find(([k]) => book.group.includes(k))?.[1] || (book.corpus === "TANAKH" ? "library" : "beit-midrash");
}

/** פתיחת הפרק: ציור רחב, ועליו שם הפרק */
export default function ChapterOpen({ book, chapter, title, sub, n = 0 }: { n?: number; book: Book | undefined; chapter: number | null; title: string; sub: string }) {
  return (
    <div className="ch-open no-print" aria-hidden data-chapter-open>
      {book && <span className="pg-tint" style={{ background: `radial-gradient(70rem 46rem at 50% -8rem, color-mix(in oklab, ${coverOf(book.en)?.color ?? CORPUS_DEEP[book.corpus]} 55%, transparent), transparent 72%)` }} />}
      <PageScene name={chapterScene(book, chapter)} />
      {book && chapter === 1 && <TorahInitial en={book.en} />}
      <p className="ch-title">{title}</p>
      <p className="ch-sub">{sub}</p>
      {n > 0 && <FlipNumber n={n} label={book?.corpus === "TANAKH" ? "פסוקים" : "קטעים"} />}
    </div>
  );
}
