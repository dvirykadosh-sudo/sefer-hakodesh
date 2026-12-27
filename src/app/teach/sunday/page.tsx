import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { SUNDAY } from "@/data/debates";
const description = "שלושים מפגשים לקהילות, מן ההיכרות ועד חגיגת הסיום.";
export const metadata: Metadata = { title: "בית ספר של יום ראשון", description, openGraph: { title: "בית ספר של יום ראשון", description, images: [ogPage("/teach/sunday")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="בית ספר של יום ראשון" d={description} up={{ href: "/teach", label: "למורים" }} /><p className="mt-6 max-w-2xl text-xl">כל מפגש הוא שעתיים: פתיחה בשיר, לימוד קצר, פעילות בידיים, הפסקה וקריאה. מתאים לילדים שלא לומדים בבית ספר יהודי.</p><div className="mt-4"><PrintButton label="הדפסת התוכנית" /></div><ol className="mt-4">{SUNDAY.map(([t, x, a, h], i) => <li key={t} className="grid break-inside-avoid gap-x-6 border-b border-line py-4 sm:grid-cols-[3rem_1fr_8rem]"><b className="font-serif text-3xl text-gold">{i + 1}</b><div><h2 className="font-serif text-2xl font-bold"><Link href={h} className="hover:text-accent">{t}</Link></h2><p className="text-lg">{x}. <b>פעילות: </b>{a}.</p></div><CheckOne id={`sunday-${i + 1}`} label="העברנו" /></li>)}</ol></main>;
}
