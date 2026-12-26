import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HandBook, { type Held } from "@/components/book3d/HandBook";
import MegillahRoll from "@/components/book3d/MegillahRoll";
import TorahCase from "@/components/book3d/TorahCase";
import TopHead from "@/components/ui/TopHead";
import { bookAuthor } from "@/data/authors";
import { bookPlace, bookWhen } from "@/lib/book-when";
import { bookSize, bookUrlTitle, CORPUS_DEEP, findBook, firstSection } from "@/lib/catalog";
import { coverOf } from "@/lib/covers";
import { makeUrlRef, safeDecode, studyHref } from "@/lib/refs";
import { localBook, plainText } from "@/lib/tanakh-local";

type P = { params: Promise<{ name: string }> };
const up = { href: "/hold", label: "ספרים ביד" };
const bare = (s: string) => plainText(s).replace(/־/g, " ").replace(/[\u0591-\u05c7]/g, "").replace(/[׃:]/g, "");
const PRAY: Record<string, Held> = {
  siddur: { he: "סידור", cover: null, color: "#1d2c6b", thick: 46, stuff: "velvet", clasp: false, by: "נוסח עדות המזרח", place: "", when: "", href: "/siddur", start: "/siddur", key: "siddur" },
  haggadah: { he: "הגדה של פסח", cover: null, color: "#b9bec6", thick: 20, stuff: "silver", clasp: false, by: "נוסח עדות המזרח", place: "", when: "", href: "/texts/haggadah", start: "/texts/haggadah", key: "haggadah" },
  machzor: { he: "מחזור", cover: null, color: "#6d1428", thick: 58, stuff: "velvet", clasp: true, by: "לימים נוראים ולרגלים", place: "", when: "", href: "/machzor", start: "/machzor", key: "machzor" },
};
function held(raw: string): Held | null {
  const n = safeDecode(raw); if (PRAY[n]) return PRAY[n];
  const silver = n.startsWith("silver-"), b = findBook(n.replace(/^silver-/, "")); if (!b) return null;
  const c = coverOf(b.en), s = bookSize(b);
  return { he: silver ? `מגילת ${b.he}` : b.he, cover: silver ? null : (c?.large ?? null), color: silver ? "#b9bec6" : (c?.color ?? CORPUS_DEEP[b.corpus]), thick: Math.round(18 + Math.min(52, Math.sqrt(s) * 4)), stuff: silver ? "silver" : c ? "paint" : "leather", clasp: !silver && s > 90, by: bookAuthor(b).author.replace(/ \(.*/, ""), place: bookPlace(b) ?? "", when: bookWhen(b).label, href: `/book/${bookUrlTitle(b)}`, start: studyHref(makeUrlRef(b, firstSection(b))), key: bookUrlTitle(b), small: b.group === "מוסר" };
}
export async function generateMetadata({ params }: P): Promise<Metadata> { const n = (await params).name, t = n === "torah" ? "ספר תורה בתיק" : n.startsWith("roll-") ? `מגילת ${findBook(safeDecode(n.slice(5)))?.he ?? ""}` : held(n)?.he; return t ? { openGraph: { images: [ogPage("/hold")] }, title: `${t} ביד`, robots: { index: !n.startsWith("silver") } } : {}; }
export default async function HoldBook({ params }: P) {
  const n = (await params).name;
  if (n === "torah") { const g = localBook("Genesis")!; return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="ספר תורה בתיק" d="הקישו על התיק. הוא נפתח לשניים, והקלף עומד זקוף." up={up} /><div className="mt-8"><TorahCase he="בראשית" href="/scroll" text={[g[0].slice(0, 13).map(bare).join(" "), g[0].slice(13, 27).map(bare).join(" ")]} /></div></main>; }
  if (n.startsWith("roll-")) { const b = findBook(safeDecode(n.slice(5))), t = b && ["Song of Songs", "Ruth", "Lamentations", "Ecclesiastes", "Esther"].includes(b.en) ? localBook(b.en) : null; if (!b || !t) notFound(); return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t={`מגילת ${b.he}`} d="פותחים וגוללים לרוחב, בגרירה או בכפתורים." up={up} /><div className="mt-8"><MegillahRoll he={b.he} text={t.map((c) => c.map(bare).join(" "))} /></div></main>; }
  const b = held(n); if (!b) notFound();
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t={b.he} d="גררו כדי לסובב. הקישו כדי לפתוח." up={up} /><div className="mt-4"><HandBook b={b} /></div></main>;
}
