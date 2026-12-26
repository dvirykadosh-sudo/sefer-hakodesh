import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { HAFTAROT } from "@/data/haftarot";
import { PARASHOT } from "@/data/parashot";
import { softName } from "@/lib/puzzles";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";

const description = "פסוק מהפרשה מול פסוק מההפטרה, ומה מחבר ביניהם, לכל 54 הפרשות.";
export const metadata: Metadata = { title: "הפרשה וההפטרה", description, openGraph: { title: "הפרשה וההפטרה", description, images: [ogPage("/haftarot")] } };
export const dynamic = "force-static";
const verse = (r: string) => { const [b, c, v] = r.split("."); return softName(plainText(localBook(b.replace(/_/g, " "))?.[Number(c) - 1]?.[Number(v) - 1] ?? "").replace(/[\u0591-\u05af\u05bd]/g, "").replace(/\{[פס]\}/g, "").trim()); };
const BOOKS = [["Genesis", "בראשית"], ["Exodus", "שמות"], ["Leviticus", "ויקרא"], ["Numbers", "במדבר"], ["Deuteronomy", "דברים"]];
export default function HaftarotPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead t="הפרשה וההפטרה" d={description} scene="two-ways" />
      <nav aria-label="חומשים" className="no-print mt-6 flex flex-wrap gap-x-6">{BOOKS.map(([en, he]) => <a key={en} href={`#${en}`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{he}</a>)}</nav>
      {BOOKS.map(([en, he]) => <section key={en} id={en} className="mt-12 scroll-mt-20"><h2 className="font-serif text-4xl font-bold sm:text-5xl">{he}</h2>
        {PARASHOT.map((p, i) => { if (p.book !== en) return null; const [h, a, b, t] = HAFTAROT[i]; return <article key={p.he} className="border-b border-line py-7" data-haf><h3 className="font-serif text-3xl font-bold"><Link href={`/parasha/${i + 1}`} className="hover:text-accent">{p.he}</Link></h3><p className="mt-1 text-lg">{t}</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 sm:gap-10">{[["בפרשה", a, a], ["בהפטרה", b, h]].map(([l, r, go]) => <div key={l}><p className="font-serif text-2xl leading-loose">{verse(r)}</p><p className="text-muted">{l}: <Link href={`/study/${go}`} className="text-accent underline underline-offset-4">{verseRef(r)}</Link></p></div>)}</div></article>; })}</section>)}
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">יש פרשות שהעדות מפטירות בהן פרקים שונים, ובשבתות מיוחדות ההפטרה מתחלפת. מה שקוראים בפועל כתוב בלוח של בית הכנסת.</p>
    </main>
  );
}
