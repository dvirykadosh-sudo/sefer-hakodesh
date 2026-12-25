import PageScene, { BOOK_SCENE, PARASHA_SCENE, SEDER_SCENE, type SceneName } from "@/components/ui/PageScene";
import { PARASHOT, parashaOf } from "@/data/parashot";
import type { Book } from "@/lib/catalog";

/** מזהי הפרשות כמו ב-PARASHA_SCENE, לפי סדר PARASHOT */
const IDS = "bereshit noach lech-lecha vayera chayei-sara toldot vayetze vayishlach vayeshev miketz vayigash vayechi shemot vaera bo beshalach yitro mishpatim terumah tetzaveh ki-tisa vayakhel pekudei vayikra tzav shemini tazria metzora acharei-mot kedoshim emor behar bechukotai bamidbar naso behaalotcha shelach korach chukat balak pinchas matot masei devarim vaetchanan ekev reeh shoftim ki-tetze ki-tavo nitzavim vayelech haazinu vezot-haberacha".split(" ");
/** הציור של הפרק: לפי הפרשה, הספר או הסדר */
export function chapterScene(book: Book | undefined, chapter: number | null): SceneName {
  if (!book) return "beit-midrash";
  const p = chapter ? parashaOf(book.en, chapter) : null;
  return (p && PARASHA_SCENE[IDS[PARASHOT.indexOf(p)]]) || BOOK_SCENE[book.en] || Object.entries(SEDER_SCENE).find(([k]) => book.group.includes(k))?.[1] || (book.corpus === "TANAKH" ? "library" : "beit-midrash");
}

/** פתיחת הפרק: ציור רחב, ועליו שם הפרק */
export default function ChapterOpen({ book, chapter, title, sub }: { book: Book | undefined; chapter: number | null; title: string; sub: string }) {
  return (
    <div className="ch-open no-print" aria-hidden data-chapter-open>
      <PageScene name={chapterScene(book, chapter)} />
      <p className="ch-title">{title}</p>
      <p className="ch-sub">{sub}</p>
    </div>
  );
}
