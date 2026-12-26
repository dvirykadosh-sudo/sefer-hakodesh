import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import FilterList from "@/components/words/FilterList";
import TopHead from "@/components/ui/TopHead";
import { TALKS } from "@/data/family";
import { heRefFromUrl } from "@/lib/refs";
const description = "כעס, שיתוף, אחריות ופחד: עשרים שיחות קצרות לפי סיפורי התנ״ך.";
export const metadata: Metadata = { title: "שיחות משפחה", description, openGraph: { title: "שיחות משפחה", description, images: [ogPage("/family/talks")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="שיחות משפחה" d={description} up={{ href: "/kids", label: "לילדים" }} /><FilterList label="חיפוש לפי רגש או נושא" unit="שיחות" className="mt-4" items={TALKS.map((t) => { const u = `${t.r[0].replace(/ /g, "_")}.${t.r[1]}`; return { k: t.t, s: `${t.k} ${t.t} ${t.x}`, el: <article className="break-inside-avoid border-b border-line py-6"><p className="text-gold">{t.k}</p><h2 className="font-serif text-3xl font-bold">{t.t}</h2><p className="mt-2 text-xl leading-relaxed">{t.x} <Link href={`/study/${u}.${t.r[2]}`} className="text-accent underline underline-offset-4">{heRefFromUrl(u)}</Link></p><ul className="mt-3 list-disc space-y-1 ps-6 text-xl">{t.q.map((q) => <li key={q}>{q}</li>)}</ul><p className="mt-3 text-xl"><b>עושים יחד: </b>{t.a}</p></article> }; })} /></main>;
}
