import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import BookCover from "@/components/ui/BookCover";
import TopHead from "@/components/ui/TopHead";
import { bookAuthor } from "@/data/authors";
import { bookWhen } from "@/lib/book-when";
import { BOOKS, bookUrlTitle, CORPUS_LABELS, type Book } from "@/lib/catalog";
import { countOf } from "@/lib/count";

const description = "כל ספרי הספרייה לפי הזמן שבו נכתבו או נחתמו.";
export const metadata: Metadata = { title: "ציר הזמן של הספרים", description, openGraph: { title: "ציר הזמן של הספרים", description, images: [ogPage("/library/time")] } };
export default function BooksTimePage() {
  const m = new Map<string, { at: number; label: string; sets: Map<string, Book[]> }>();
  for (const b of BOOKS) { const w = bookWhen(b), k = `${w.at}${w.label}`, a = bookAuthor(b), e = m.get(k) ?? { ...w, sets: new Map() }, g = b.corpus === "TANAKH" ? b.en : `${b.corpus}|${a.author}`; e.sets.set(g, [...(e.sets.get(g) ?? []), b]); m.set(k, e); }
  const list = [...m.values()].sort((a, b) => a.at - b.at);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <TopHead t="ציר הזמן של הספרים" d={`${description} זמני התנ״ך לפי המסורת בבבא בתרא, ולכן בלי שנה.`} up={{ href: "/library", label: "כל הספרים" }} />
      <ol className="bt" data-books-time={list.length}>{list.map((e) => (
        <li key={e.label + e.at}><h2>{e.label}</h2><ul>{[...e.sets.values()].map((l) => { const b = l[0], solo = l.length === 1; return (
          <li key={b.en}><Link href={solo ? `/book/${bookUrlTitle(b)}` : `/library?corpus=${b.corpus}&q=${encodeURIComponent({ MIDRASH: b.he.split(" ")[0] === "תנחומא" ? "תנחומא" : "", HALAKHA: b.he.split(" ")[0], MACHSHAVA: b.he.split(" ")[0] }[b.corpus as string] ?? "")}`} className={solo ? "" : "bt-many"}><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /><b>{solo ? b.he : ["MISHNAH", "BAVLI", "YERUSHALMI", "TOSEFTA"].includes(b.corpus) ? CORPUS_LABELS[b.corpus] : b.group.split(" — ")[0]}</b><span>{solo ? bookAuthor(b).author.replace(/ \(.*/, "") : countOf(l.length, "ספרים")}</span></Link></li>); })}</ul></li>))}</ol>
    </main>
  );
}
