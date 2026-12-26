import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { EXTRA_UNITS, VERSE_MEASURES } from "@/data/verse-measures";
import { LENGTH, measure, VOLUME } from "@/lib/measures";
import { softName } from "@/lib/puzzles";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";
const description = "התיבה, הארון, המן וגלית: מידות שכתובות בפסוק, בסנטימטרים, במטרים ובליטרים.";
export const metadata: Metadata = { title: "מידות בתוך הפסוק", description, openGraph: { title: "מידות בתוך הפסוק", description, images: [ogPage("/torah-measures")] } };
export const dynamic = "force-static";
const unit = (u: string): ["length" | "volume", number] => EXTRA_UNITS[u] ?? (LENGTH.some(([x]) => x === u) ? ["length", LENGTH.find(([x]) => x === u)![1]] : ["volume", VOLUME.find(([x]) => x === u)![1]]);
const FR: Record<number, string> = { 0.1: "עשירית", 0.25: "רבע", 1.5: "אחת וחצי", 2.5: "שתיים וחצי" };
export default function TorahMeasuresPage() {
  const refs = [...new Set(VERSE_MEASURES.map((x) => x[0]))];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מידות בתוך הפסוק" d={description} scene="noach" />
      <div className="mt-8 border-t border-line">{refs.map((r) => { const [b, c, v] = r.split("."); return <article key={r} className="border-b border-line py-8" data-vm>
        <p className="font-serif text-2xl leading-loose">{softName(plainText(localBook(b.replace(/_/g, " "))![Number(c) - 1][Number(v) - 1]).replace(/[\u0591-\u05af\u05bd]/g, ""))}</p><p><Link href={`/study/${r}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{verseRef(r)}</Link></p>
        <dl className="mt-2">{VERSE_MEASURES.filter((x) => x[0] === r).map(([, t, n, u]) => { const [k, size] = unit(u); return <div key={t} className="grid gap-x-6 py-2 sm:grid-cols-[1fr_1fr]"><dt className="text-lg">{t} <span className="text-muted">({FR[n] ?? n} {u})</span></dt><dd className="font-serif text-2xl font-bold">{measure(k, n, size, 0)} <span className="font-sans text-base font-normal text-muted">או</span> {measure(k, n, size, 1)}</dd></div>; })}</dl></article>; })}</div>
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">המספר הראשון לפי שיטת ר׳ חיים נאה, השני לפי החזון איש. באמה של כלי המשכן ובאמה של גלית יש שיטות נוספות. לשיעורים להלכה למעשה שואלים רב. <Link href="/gates/measures" className="text-accent underline underline-offset-4">שער המידות</Link></p>
    </main>
  );
}
