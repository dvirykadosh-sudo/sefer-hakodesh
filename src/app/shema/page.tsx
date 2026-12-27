import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import ShemaText, { type ShemaPart } from "@/components/siddur/ShemaText";
import { lettersOnly, noTeamim } from "@/lib/stam";
import { localChapter } from "@/lib/tanakh-local";
const t = "קריאת שמע", description = "שלוש הפרשות בכתב סת״ם, עם טעמי המקרא, כמו שקוראים בתורה.";
export const metadata: Metadata = { title: t, description, openGraph: { title: t, description, images: [ogPage("/shema")] } };
/** הנוסח נחתך מהתנ״ך השמור. האותיות הגדולות (ע, ד) נשארות, וסימני הפרשיות יורדים */
const cut = (book: string, ch: number, a: number, b: number) => (localChapter(book, ch) ?? []).slice(a - 1, b).map((v) => v.replace(/<span class="mam-spi[^"]*">[^<]*<\/span>/g, "").replace(/<(?!\/?(?:big|small)>)[^>]*>/g, " ").replace(/&nbsp;|&thinsp;/g, " ").replace(/\s+/g, " ").trim()).join(" ");
const PARTS = [
  { t: "שמע ואהבת", book: "Deuteronomy", ch: 6, a: 4, b: 9, ref: "דברים ו׳, ד׳–ט׳", after: "בָּרוּךְ שֵׁם כְּבוֹד מַלְכוּתוֹ לְעוֹלָם וָעֶד" },
  { t: "והיה אם שמוע", book: "Deuteronomy", ch: 11, a: 13, b: 21, ref: "דברים י״א, י״ג–כ״א" },
  { t: "ציצית", book: "Numbers", ch: 15, a: 37, b: 41, ref: "במדבר ט״ו, ל״ז–מ״א" },
];
export default function ShemaPage() {
  const parts: ShemaPart[] = PARTS.map((p) => { const h = cut(p.book, p.ch, p.a, p.b); return { t: p.t, ref: p.ref, href: `/study/${p.book}.${p.ch}.${p.a}`, after: p.after, v: [h, noTeamim(h), lettersOnly(h)] }; });
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={t} d={description} scene="dawn-window" up={{ href: "/siddur", label: "סידור" }} />
      <ShemaText parts={parts} />
      <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">בתפילה קוראים מתוך הסידור, שיש בו גם הברכות שלפני קריאת שמע ואחריה. הכתב כאן הוא גופן מחשב, ואינו כשר לתפילין או למזוזה. יש בדף שמות קדושים: דף שהודפס צריך גניזה.</p>
      <p className="no-print mt-3 flex flex-wrap gap-x-6 text-lg"><Link href="/siddur" className="inline-flex min-h-11 items-center text-accent">לסידור</Link><Link href="/tefila" className="inline-flex min-h-11 items-center text-accent">להבין את התפילה</Link><Link href="/teamim" className="inline-flex min-h-11 items-center text-accent">טעמי המקרא</Link></p>
    </main>
  );
}
