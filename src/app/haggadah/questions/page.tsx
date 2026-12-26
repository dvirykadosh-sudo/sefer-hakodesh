import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import PrintButton from "@/components/school/PrintButton";
import SederTabs from "@/components/moadim/SederTabs";
import { SEDER_Q } from "@/data/moadim";

const description = "שאלות לליל הסדר לכל גיל, מגיל ארבע ועד מבוגרים. להדפסה ולגזירה.";
export const metadata: Metadata = { title: "שאלות לליל הסדר", description, openGraph: { title: "שאלות לליל הסדר", description, images: [ogPage("/haggadah")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function SederQuestionsPage() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="שאלות לליל הסדר" d={description} up={{ href: "/holidays/pesach", label: "פסח" }} /><SederTabs at="/haggadah/questions" />
    {SEDER_Q.map((s) => <section key={s.age} className="mt-10" style={{ breakInside: "avoid" }}><h2 className="font-serif text-3xl font-bold">{/^\d/.test(s.age) ? <>גיל {s.age}</> : s.age}</h2><ul className="mt-3 grid border-s border-t border-dashed border-line sm:grid-cols-2">{s.q.map((q) => <li key={q} className="border-b border-e border-dashed border-line p-5 font-serif text-xl leading-relaxed">{q}</li>)}</ul></section>)}
    <p className="mt-8 text-lg text-muted">גוזרים לפי הקווים לפני החג ושמים פתק מתחת לכל צלחת. <Link href="/questions" className={LINK}>עוד שאלות לשולחן</Link></p><div className="no-print mt-4"><PrintButton label="הדפסה" /></div></main>;
}
