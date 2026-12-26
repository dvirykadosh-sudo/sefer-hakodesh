import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { softName } from "@/lib/puzzles";
import { taam, TAAMIM } from "@/lib/musar";
const description = "למה ציוותה התורה? לכל מצווה, הטעם בלשון ספר החינוך.";
export const metadata: Metadata = { title: "טעמי המצוות", description, openGraph: { title: "טעמי המצוות", description, images: [ogPage("/musar")] } };
export default function TaamimPage() {
  const items = Array.from({ length: TAAMIM }, (_, i) => { const t = taam(i + 1)!, he = softName(t.t); return { k: String(t.n), s: `${t.t.replace(/[\u0591-\u05c7]/g, "")} ${t.n}`, el: <Link href={`/musar/taamim/${t.n}`} className="grid min-h-14 grid-cols-[3.5rem_1fr] items-center py-2 text-lg hover:text-accent"><b className="font-serif text-xl">{t.n}</b><span className="font-serif text-xl">{he}</span></Link> }; });
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="טעמי המצוות" d={description} up={{ href: "/musar", label: "מוסר ומחשבה" }} /><p className="mt-6 max-w-2xl text-xl leading-relaxed">בעל ספר החינוך כתב לבנו הצעיר ולחבריו. בכל מצווה הוא מחפש ״משורשי המצווה״: לא הוכחה, אלא דרך שבה הלב מתקרב אליה.</p><FilterList label="חיפוש מצווה" unit="מצוות" items={items} className="mt-6 divide-y divide-line border-y border-line" /></main>;
}
