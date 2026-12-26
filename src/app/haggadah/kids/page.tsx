import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import PrintButton from "@/components/school/PrintButton";
import SederKids from "@/components/moadim/SederKids";
import SederTabs from "@/components/moadim/SederTabs";
import { SEDER_KIDS } from "@/data/moadim";

const description = "ליל הסדר לילדים: חמישה עשר שלבים, מה עושים, שאלה לכל שלב ומשחק.";
export const metadata: Metadata = { title: "הסדר לילדים", description, openGraph: { title: "הסדר לילדים", description, images: [ogPage("/haggadah")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function SederKidsPage() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="הסדר לילדים" d={description} up={{ href: "/holidays/pesach", label: "פסח" }} /><SederTabs at="/haggadah/kids" /><SederKids rows={SEDER_KIDS} />
    <p className="mt-8 text-lg">בחג עצמו משתמשים בדף מודפס. <Link href="/kids/pesach" className={LINK}>סיפור יציאת מצרים</Link></p><div className="no-print mt-4"><PrintButton label="הדפסה" /></div></main>;
}
