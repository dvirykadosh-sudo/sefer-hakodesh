import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import ShmitaCalc from "@/components/moadim/ShmitaCalc";
import { passage } from "@/lib/tanakh-sets";
import { softName } from "@/lib/puzzles";
const L: [string, string, string][] = [["הגינה", "לא זורעים ולא זומרים כדי להצמיח. מה שנחוץ כדי שהעץ לא ימות מותר בדרכים מסוימות, ושואלים לפני כן.", "Leviticus.25.4"], ["ירקות", "חכמים אסרו ספיחים: ירקות ותבואה שגדלו בשביעית מעצמם. לכן בוחרים מקור ידוע.", "Mishnah_Sheviit.9.1"], ["פירות", "פירות העץ מותרים, ויש בהם קדושת שביעית. מאיזו שנה בדיוק? תלוי מתי הם חנטו.", "Mishnah_Sheviit.5.1"], ["קדושת שביעית", "אוכלים כדרך שאוכלים, ולא משחיתים. לשאריות יש כלי מיוחד עד שיתקלקלו.", "Mishnah_Sheviit.8.1"], ["הפקר", "בעל השדה פותח אותו לכולם: העני, הגר והחיה אוכלים כמוהו.", "Exodus.23.11"], ["ביעור", "כשאותו מין נגמר בשדה, מפקירים את מה שבבית.", "Mishnah_Sheviit.9.2"], ["כספים", "בסוף השנה חובות נשמטים. הלל תיקן פרוזבול, כדי שלא יפסיקו להלוות לעניים.", "Mishnah_Sheviit.10.3"], ["הקהל", "במוצאי השמיטה, בסוכות, התאספו אנשים, נשים וטף לשמוע תורה מפי המלך.", "Deuteronomy.31.12"]];

const description = "באיזו שנה של השמיטה אנחנו, מתי הבאה, ומה משתנה בבית, בגינה ובקניות.";
export const metadata: Metadata = { title: "שנת השמיטה", description, openGraph: { title: "שנת השמיטה", description, images: [ogPage("/shmita")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function ShmitaPage() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="שנת השמיטה" d={description} scene="land" /><p className="mt-6 font-serif text-2xl leading-loose">{passage("Leviticus", 25, 2, 4)!.verses.map((v) => softName(v.t)).join(" ")}</p><p><Link href="/study/Leviticus.25" className={LINK}>ויקרא כ״ה</Link></p><ShmitaCalc />
    <dl className="mt-12 border-t border-line">{L.map(([t, x, r]) => <div key={t} className="grid gap-x-8 border-b border-line py-5 sm:grid-cols-[10rem_1fr]"><dt className="font-serif text-2xl font-bold">{t}</dt><dd className="text-lg leading-relaxed">{x} <Link href={`/study/${r}`} className={LINK}>המקור</Link></dd></div>)}</dl>
    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">בקניית ירקות בשמיטה נוהגים בכמה דרכים: אוצר בית דין, היתר מכירה, תוצרת חוץ ועוד. יש פוסקים לכל דרך, וכל אחד נוהג לפי רבו. המניין כאן הוא המקובל היום, ולפיו ה׳תשפ״ב הייתה שמיטה.</p></main>;
}
