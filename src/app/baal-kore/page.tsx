import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { PARASHOT } from "@/data/parashot";
import { countOf } from "@/lib/count";
import { readerNotes } from "@/lib/reader-notes";

const description = "הכנה לקריאה בתורה: קרי וכתיב, טעמים נדירים ומילים שנכתבות אותו דבר ונקראות אחרת.";
export const metadata: Metadata = { title: "הכנה לבעל קורא", description, openGraph: { title: "הכנה לבעל קורא", description, images: [ogPage("/baal-kore")] } };
export const dynamic = "force-static";
const BOOKS = [["Genesis", "בראשית"], ["Exodus", "שמות"], ["Leviticus", "ויקרא"], ["Numbers", "במדבר"], ["Deuteronomy", "דברים"]];
export default function BaalKorePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="הכנה לבעל קורא" d={description} scene="shabbat-shul" />
      {BOOKS.map(([en, he]) => <section key={en} className="mt-12"><h2 className="font-serif text-4xl font-bold">{he}</h2><ul className="mt-2 grid gap-x-12 sm:grid-cols-2">{PARASHOT.map((p, i) => { if (p.book !== en) return null; const x = readerNotes(i + 1)!; return <li key={p.he} className="border-b border-line"><Link href={`/baal-kore/${i + 1}`} className="flex min-h-16 items-baseline justify-between gap-4 py-3 hover:text-accent"><span className="font-serif text-2xl font-bold">{p.he}</span><span className="text-end text-muted">{countOf(x.pairs.length, "מילים")} לתשומת לב</span></Link></li>; })}</ul></section>)}
    </main>
  );
}
