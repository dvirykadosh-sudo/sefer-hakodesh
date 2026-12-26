import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import FilterList from "@/components/words/FilterList";
import TopHead from "@/components/ui/TopHead";
import { KIDS_QA } from "@/data/kids-qa";
const description = "מאה שאלות של ילדים על ה׳, תורה, שבת, חגים ואנשים, עם תשובות קצרות.";
export const metadata: Metadata = { title: "ילדים שואלים", description, openGraph: { title: "ילדים שואלים", description, images: [ogPage("/kids/questions")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="ילדים שואלים" d={description} up={{ href: "/kids", label: "לילדים" }} /><FilterList label="חיפוש שאלה" unit="שאלות" className="mt-4" items={KIDS_QA.flatMap((g) => g.l.map(([q, a], i) => ({ k: q, s: `${g.t} ${q} ${a}`, el: <div className="border-b border-line py-4">{i === 0 && <p className="pb-2 text-lg text-gold">{g.t}</p>}<h2 className="font-serif text-2xl font-bold">{q}</h2><p className="mt-1 text-xl leading-relaxed">{a}</p></div> })))} />
    <p className="mt-8 text-lg text-muted">התשובות קצרות, ונכתבו כדי לפתוח שיחה. בשאלה של הלכה שואלים רב.</p></main>;
}
