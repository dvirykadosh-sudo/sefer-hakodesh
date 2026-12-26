import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Bless from "@/components/school/Bless";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { softName } from "@/lib/puzzles";
import { localBook, plainText } from "@/lib/tanakh-local";

const description = "ברכת הבנים והבנות לליל שבת, עם שמות הילדים בתוך הנוסח, על המסך או מודפסת.";
export const metadata: Metadata = { title: "ברכת הבנים", description, openGraph: { title: "ברכת הבנים", description, images: [ogPage("/family/bless")] } };
const verse = (b: string, c: number, v: number) => softName(plainText(localBook(b)?.[c - 1]?.[v - 1] ?? "").replace(/[\u0591-\u05af\u05bd\u05c0]/g, "").replace(/׃$/, ""));
export default function BlessPage() {
  // הפסוקים נחתכים מהתנ״ך השמור: ״ישימך אלהים...״ הוא חלק מפסוק. הדף מודפס, ולכן השם נכתב ה׳
  const eph = verse("Genesis", 48, 20).split(" "), from = eph.findIndex((w) => w.replace(/[֑-ׇ]/g, "").startsWith("ישמך"));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><PageScene name="shabbat-window" /><Breadcrumbs items={[{ href: "/family", label: "לימוד הורים וילדים" }, { label: "ברכת הבנים" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">ברכת הבנים</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">כותבים את שמות הילדים, והברכה מופיעה לכל אחד בשמו. השמות נשמרים רק במכשיר הזה.</p></div>
      <Bless boy={eph.slice(from, from + 4).join(" ")} priestly={[24, 25, 26].map((v) => verse("Numbers", 6, v))} />
    </main>
  );
}
