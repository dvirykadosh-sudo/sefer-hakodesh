import Link from "next/link";
import VERSES from "@/data/cover-verses.json";
const SCENE: Record<string, string> = { ex: "sea", lv: "kodashim", nu: "tents", dt: "land", ru: "zeraim", ss: "vineyard", es: "purim", lm: "kotel", am: "pasture", dn: "babylon", er: "babylon" };
const BY = { torah: "garden", neviim: "land", ketuvim: "olive" } as Record<string, string>;
/** ספר אחד לכל שבוע, לפי סדר התנ״ך, עם ציור רחב והפסוק של הכריכה */
export default function BookOfWeek({ books }: { books: { code: string; he: string; cover: string | null; sec: string }[] }) {
  const list = books.filter((b) => b.code in VERSES);
  if (!list.length) return null;
  const b = list[Math.floor((Date.now() / 86_400_000 + 4) / 7) % list.length], s = SCENE[b.code] ?? BY[b.sec] ?? "olive";
  return (
    <section className="season" aria-labelledby="bow" data-book-week={b.code}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <picture style={{ display: "contents" }}><source type="image/avif" srcSet={`/scenes/${s}-s.avif 800w, /scenes/${s}.avif 1600w`} sizes="(max-width: 640px) 60vw, 100vw" /><img src={`/scenes/${s}.webp`} srcSet={`/scenes/${s}-s.webp 800w, /scenes/${s}.webp 1600w`} sizes="(max-width: 640px) 60vw, 100vw" alt="" width={1600} height={900} loading="lazy" /></picture>
      <div><p className="text-lg">ספר השבוע</p><h2 id="bow" className="font-serif text-5xl font-bold sm:text-7xl">{b.he}</h2><p className="mt-3 max-w-xl font-serif text-2xl leading-relaxed">{(VERSES as Record<string, string>)[b.code]}</p>
        <Link href={`/sifrei/${b.code}`} className="press mt-6 inline-flex min-h-12 items-center rounded-lg bg-[#f4dfa6] px-6 font-semibold text-[#1d1408]">לפתוח את הספר</Link></div>
    </section>
  );
}
