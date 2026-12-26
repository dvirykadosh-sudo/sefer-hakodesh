import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import HouseMap from "@/components/moadim/HouseMap";
import PrintButton from "@/components/school/PrintButton";
import { ROOMS } from "@/data/moadim";
const STEPS: [string, string][] = [["מתי", "בליל י״ד בניסן, מיד כשנעשה חושך. כשערב פסח חל בשבת, הסדר משתנה."], ["איך", "מכבים אור, לוקחים נר שעווה אחד או פנס, ומברכים ״על ביעור חמץ״."], ["איפה", "בכל מקום שמכניסים אליו חמץ, גם בסדקים. מקום שאין מכניסים אליו חמץ אינו צריך בדיקה."], ["פתיתים", "רבים מניחים עשרה פתיתים עטופים. רושמים איפה, כדי שלא יאבד אחד."], ["ביטול", "אחרי הבדיקה מבטלים את מה שלא ראינו. אומרים בלשון שמבינים."], ["ביעור", "בבוקר שורפים עד סוף הזמן, ומבטלים שוב את הכול."]];

const description = "מפת הבית לבדיקת חמץ: עוברים חדר אחר חדר ומסמנים מה נבדק.";
export const metadata: Metadata = { title: "בדיקת חמץ", description, openGraph: { title: "בדיקת חמץ", description, images: [ogPage("/bedika")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function BedikaPage() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="בדיקת חמץ" d={description} up={{ href: "/holidays/pesach", label: "פסח" }} /><HouseMap rooms={ROOMS} />
    <dl className="mt-14 grid gap-x-14 border-t border-line md:grid-cols-2">{STEPS.map(([t, x]) => <div key={t} className="border-b border-line py-5"><dt className="font-serif text-2xl font-bold">{t}</dt><dd className="mt-1 text-lg leading-relaxed">{x}</dd></div>)}</dl>
    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">ניקיון של אבק אינו ביעור חמץ. מחפשים אוכל. בכל ספק שואלים רב. <Link href="/study/Shulchan_Arukh,_Orach_Chayim.431" className={LINK}>שולחן ערוך, סימן תל״א והלאה</Link></p><div className="no-print mt-4"><PrintButton label="הדפסה" /></div></main>;
}
