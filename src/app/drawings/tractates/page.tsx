import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import TractateGate from "@/components/play/TractateGate";
import EcoPrint from "@/components/ui/EcoPrint";
import { slugOf, TRACTATES } from "@/lib/mishnah-local";
const description = "שער בסגנון תחריט לכל מסכת, ובמרכזו חפץ שהמסכת עוסקת בו.";
export const metadata: Metadata = { title: "שערי המסכתות", description, openGraph: { title: "שערי המסכתות", description, images: [ogPage("/drawings")] } };
export const dynamic = "force-static";

export default function Page() {
  const s = [...new Set(TRACTATES.map((b) => b.group))];
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="שערי המסכתות" d={description} up={{ href: "/drawings", label: "אטלס הציורים" }} />
    <p className="mt-4 max-w-2xl text-lg leading-relaxed">בדפוסים הישנים פתחו כל ספר בשער של עמודים וקשת, לומר שנכנסים לתוכו. החיבור של החפץ למסכת הוא שלנו.</p>
    {s.map((g) => <section key={g} className="mt-12" aria-label={g}><h2 className="font-serif text-4xl font-bold">{g}</h2><ul className="tg-g mt-5">{TRACTATES.filter((b) => b.group === g).map((b) => <li key={b.en}><Link href={`/mishnah/${slugOf(b)}`} prefetch={false}><TractateGate he={b.he.replace(/^משנה /, "")} seder={g} /></Link></li>)}</ul></section>)}
    <div className="mt-10"><EcoPrint /></div></main>;
}
