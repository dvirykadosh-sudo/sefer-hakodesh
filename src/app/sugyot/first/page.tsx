import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { CheckOne } from "@/components/school/Checklist";
import { sets } from "@/lib/know-sets";
import { toHebrewNumeral } from "@/lib/refs";
const description = "שלושים ואחד דפים, סיפור שמכירים, ושאלה לכל דף. מסלול למי שמתחיל גמרא.";
export const metadata: Metadata = { title: "מסכת ראשונה: מגילה", description, openGraph: { title: "מסכת ראשונה: מגילה", description, images: [ogPage("/sugyot/first")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("first-tractate"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מסכת ראשונה: מגילה" d={description} scene="scroll-window" up={{ href: "/sugyot", label: "סוגיות" }} /><div className="mt-6 max-w-2xl space-y-3 text-lg leading-relaxed"><p>מגילה קצרה, והסיפור שלה מוכר. חלק גדול ממנה הוא אגדה, והדיונים בה קרובים לחיים: בית הכנסת, קריאה בתורה ופורים.</p><p>איך לומדים: קוראים את המשפט, פותחים את הדף, לומדים קטע אחד עם הפירוש, ועונים על השאלה במילים שלכם. דף בשבוע הוא קצב טוב להתחלה.</p><p className="flex flex-wrap gap-x-6"><Link href="/dictionary/abbr" className={LINK}>ראשי תיבות</Link><Link href="/siyum/text/Megillah" className={LINK}>נוסח הסיום</Link><Link href="/book/Megillah" className={LINK}>המסכת כולה</Link></p></div>{groups.map((g) => <section key={g}><h2 className="pt-10 pb-3 font-serif text-4xl font-bold">{g}</h2><ol>{l.filter((x) => x.g === g).map(({ f: [d, x, , q] }) => <li key={d} className="border-t border-line py-5" data-daf={d}><h3 className="font-serif text-2xl font-bold">דף {toHebrewNumeral(Number(d))}</h3><p className="mt-1 max-w-2xl text-lg leading-relaxed">{x}</p><p className="mt-1 max-w-2xl text-lg text-muted">לשיחה: {q}</p><div className="flex flex-wrap items-center gap-x-6"><Link href={`/study/Megillah.${d}a`} className={LINK}>עמוד א׳</Link>{d !== "32" && <Link href={`/study/Megillah.${d}b`} className={LINK}>עמוד ב׳</Link>}<CheckOne id={`meg:${d}`} label="למדתי" /></div></li>)}</ol></section>)}</main>;
}
