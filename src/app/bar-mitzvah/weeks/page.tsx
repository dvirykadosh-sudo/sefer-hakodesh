import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { BAR_WEEKS } from "@/data/family";
const description = "נושא אחד לכל שבוע, מן התפילין ועד הדרשה, עם לימוד ומשימה.";
export const metadata: Metadata = { title: "בר מצווה ב־52 שבועות", description, openGraph: { title: "בר מצווה ב־52 שבועות", description, images: [ogPage("/bar-mitzvah/weeks")] } };
export default function Page() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="בר מצווה ב־52 שבועות" d={description} up={{ href: "/bar-mitzvah", label: "בר ובת מצווה" }} /><div className="mt-5"><PrintButton label="הדפסת התוכנית" /></div><ol className="mt-6 grid gap-x-12 md:grid-cols-2">{BAR_WEEKS.map(([t, x, h, m], i) => <li key={t} className="break-inside-avoid border-b border-line py-5"><p className="text-gold">שבוע {i + 1}</p><h2 className="font-serif text-2xl font-bold"><Link href={h} className="hover:text-accent">{t}</Link></h2><p className="text-lg">{x}</p><p className="mt-1 text-lg"><b>משימה: </b>{m}.</p><CheckOne id={`barweek-${i + 1}`} label="סיימנו" /></li>)}</ol><p className="mt-8 text-lg text-muted">התוכנית מלווה את הלימוד עם רב או מלמד, ואינה מחליפה אותו.</p></main>;
}
