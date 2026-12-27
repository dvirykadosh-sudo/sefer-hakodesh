import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { sets } from "@/lib/know-sets";
import { kitText } from "@/lib/kit-text";
const description = "חמישים זוגות של מילים דומות, מה ההבדל ביניהן, ופסוק לכל זוג.";
export const metadata: Metadata = { title: "מילים קרובות בתנ״ך", description, openGraph: { title: "מילים קרובות בתנ״ך", description, images: [ogPage("/dictionary/synonyms")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מילים קרובות בתנ״ך" d={description} scene="scroll-window" up={{ href: "/dictionary", label: "מילון" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">ההבחנות הן הצעה אחת, לפי דרכם של מפרשים. לפעמים הכתוב מחליף בין המילים בשביל היופי, ואין הבדל.</p><FilterList label="חיפוש מילה" unit="זוגות" className="mt-6" items={sets("synonyms").map(({ f: [a, b, x, r] }) => { const s = kitText(r); return { k: a + b, s: `${a} ${b}`, el: <article className="border-t border-line py-5" data-syn><h2 className="font-serif text-3xl font-bold">{a} <span className="text-muted">/</span> {b}</h2><p className="mt-1 max-w-2xl text-lg leading-relaxed">{x}</p>{s && <p className="mt-2 max-w-2xl font-serif text-xl leading-loose">{s.v[0].t} <Link href={s.href} className={LINK}>{s.he}</Link></p>}</article> }; })} /></main>;
}
