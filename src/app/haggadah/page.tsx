import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { unstable_cache } from "next/cache";
import PrintButton from "@/components/school/PrintButton";
import SederTabs from "@/components/moadim/SederTabs";
import { LIVE_BOOKS } from "@/data/live-texts";
import { HAGGADAH } from "@/data/moadim";
import { getLiveParts } from "@/lib/sefaria";
export const revalidate = 86400;
const BOOK = LIVE_BOOKS.find((b) => b.id === "haggadah")!;
const refOf = (p: string) => `${BOOK.en}, ${p}`;
/** תוצאה חלקית אינה נשמרת: זריקה בתוך המטמון, וגיבוי בלי נוסח */
const load = unstable_cache(async () => { const r = await getLiveParts(BOOK.parts.map((p) => refOf(p[0]))); if (BOOK.parts.some((p) => !r[refOf(p[0])])) throw new Error("partial"); return r; }, ["haggadah-parts-v1"], { revalidate: 604800 });
const low = (h: string) => /לשם יחוד|יו”ד ק”א/.test(h.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05c7]/g, ""));

const description = "ההגדה של פסח בנוסח עדות המזרח, ובצד כל קטע פירוש קצר ושאלה לשולחן.";
export const metadata: Metadata = { title: "הגדה עם פירוש", description, openGraph: { title: "הגדה עם פירוש", description, images: [ogPage("/haggadah")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default async function HaggadahPage() {
  await perRequest();
  const text = await load().catch(() => null);
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="הגדה עם פירוש" d={description} scene="seder" up={{ href: "/holidays/pesach", label: "פסח" }} /><SederTabs at="/haggadah" />
    {!text && <p role="status" className="mt-6 text-lg">נוסח ההגדה לא נטען עכשיו, והפירוש כאן. אפשר לקרוא את הנוסח <Link href="/texts/haggadah" className={LINK}>בדף ההגדה</Link>.</p>}
    <nav aria-label="חלקי ההגדה" className="no-print mt-6 flex flex-wrap gap-x-5">{BOOK.parts.map((p, i) => <a key={p[0]} href={`#h${i + 1}`} className={LINK}>{p[1]}</a>)}</nav>
    <div data-haggadah>{BOOK.parts.map((p, i) => <section key={p[0]} id={`h${i + 1}`} className="scroll-mt-20 border-t border-line py-9 lg:grid lg:grid-cols-[1.7fr_1fr] lg:gap-14" style={{ breakInside: "auto" }}><div><h2 className="font-serif text-3xl font-bold sm:text-4xl">{p[1]}</h2>{text && <div className="text-source sefaria-html live-prayer mt-3 space-y-3">{text[refOf(p[0])].filter((h) => !low(h)).map((h, k) => <p key={k} dangerouslySetInnerHTML={{ __html: h }} />)}</div>}</div>
      <aside aria-label={`פירוש: ${p[1]}`} className="mt-5 border-s-2 border-gold ps-5 lg:mt-14 lg:self-start"><p className="text-lg leading-relaxed">{HAGGADAH[i][0]}</p>{HAGGADAH[i][1] && <p className="mt-3 font-serif text-xl font-bold">{HAGGADAH[i][1]}</p>}</aside></section>)}</div>
    <p className="mt-6 max-w-2xl text-lg text-muted">הנוסח נטען מ-Sefaria. נוסחי ״לשם ייחוד״ הושמטו כאן, והם נמצאים <Link href="/texts/haggadah" className={LINK}>בדף ההגדה השלם</Link>. מנהגי הסדר שונים, וכל משפחה נוהגת כמסורת שלה.</p><div className="no-print mt-4"><PrintButton label="הדפסת ההגדה" /></div></main>;
}
