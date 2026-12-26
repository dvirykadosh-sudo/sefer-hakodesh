import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { coverOf } from "@/lib/covers";

const description = "ספרים שמחזיקים ביד: מסובבים ופותחים. ספר תורה בתיק, מגילות וחמישה חומשים בקופסה.";
export const metadata: Metadata = { title: "ספרים ביד", description, openGraph: { title: "ספרים ביד", description: "מסובבים, פותחים ומעיינים.", images: [ogPage("/hold")] } };
const TORAH = [["Genesis", "בראשית"], ["Exodus", "שמות"], ["Leviticus", "ויקרא"], ["Numbers", "במדבר"], ["Deuteronomy", "דברים"]], MEG = [["Song_of_Songs", "שיר השירים"], ["Ruth", "רות"], ["Lamentations", "איכה"], ["Ecclesiastes", "קהלת"], ["Esther", "אסתר"]];
const MORE = [["siddur", "סידור בקטיפה"], ["machzor", "מחזור בקטיפה"], ["silver-Esther", "אסתר בכריכת כסף"], ["haggadah", "הגדה בכריכת כסף"], ["Psalms", "תהילים"], ["Berakhot", "ברכות, עם סוגר נחושת"], ["Shulchan_Arukh,_Orach_Chayim", "שולחן ערוך"], ["Mesillat_Yesharim", "מסילת ישרים, ספר כיס"]];
export default function HoldPage() {
  const L = "inline-flex min-h-12 items-center rounded-lg border border-line px-5 font-serif text-xl hover:border-accent";
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead poster t="ספרים ביד" d="מסובבים אותם לכל כיוון, פותחים את הכריכה וכותבים את השם שלכם בפנים." up={{ href: "/library", label: "כל הספרים" }} />
      <section className="mt-10"><h2 className="font-serif text-3xl font-bold">חמישה חומשי תורה בקופסה</h2>
        <div className="bx" data-box-set>{TORAH.map(([en, he]) => <Link key={en} href={`/hold/${en}`} style={{ ["--hb" as string]: coverOf(en)?.color }}><span>{he}</span></Link>)}</div></section>
      <section className="mt-14"><h2 className="font-serif text-3xl font-bold">ספר תורה בתיק</h2><p className="mt-2 text-lg text-muted">תיק עץ וכסף שנפתח לשניים, כמנהג עדות המזרח.</p><p className="mt-3"><Link className={L} href="/hold/torah">לפתיחת התיק</Link></p></section>
      <section className="mt-14"><h2 className="font-serif text-3xl font-bold">חמש מגילות</h2><ul className="mt-4 flex flex-wrap gap-3">{MEG.map(([en, he]) => <li key={en}><Link className={L} href={`/hold/roll-${en}`}>{he}</Link></li>)}</ul></section>
      <section className="mt-14"><h2 className="font-serif text-3xl font-bold">עוד ספרים</h2><ul className="mt-4 flex flex-wrap gap-3">{MORE.map(([en, he]) => <li key={en}><Link className={L} href={`/hold/${en}`}>{he}</Link></li>)}</ul></section>
    </main>
  );
}
