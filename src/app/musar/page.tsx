import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { Resume } from "@/components/musar/Done";
import { COURSES } from "@/lib/musar";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const description = "קטע קצר בכל יום או שבוע, שאלה אחת ומעשה אחד.";
export const metadata: Metadata = { title: "מסלולי מוסר ומחשבה", description, openGraph: { title: "מסלולי מוסר ומחשבה", description, images: [ogPage("/musar")] } };
export default function MusarPage() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="מסלולי מוסר ומחשבה" d={description} scene="path" />
    <ul className="mt-10 grid gap-x-14 border-t border-line md:grid-cols-2">{COURSES.map((c) => <li key={c.id} className="border-b border-line py-8"><h2 className="font-serif text-3xl font-bold"><Link href={`/musar/${c.id}`} className="hover:text-accent">{c.t}</Link></h2><p className="mt-1 text-lg leading-relaxed">{c.d}</p><Resume id={c.id} n={c.n} unit={c.unit} /></li>)}
      {[["/musar/ramban", "איגרת הרמב״ן", "קריאה שבועית מודרכת, פסקה אחר פסקה."], ["/musar/taamim", "טעמי המצוות", "לכל אחת מתרי״ג המצוות: מה הטעם לפי ספר החינוך."], ["/musar/rambam-ramban", "הרמב״ם והרמב״ן", "עשרים נושאי יסוד, ומה כל אחד מהם אומר."]].map(([h, t, d]) => <li key={h} className="border-b border-line py-8"><h2 className="font-serif text-3xl font-bold"><Link href={h} className="hover:text-accent">{t}</Link></h2><p className="mt-1 text-lg leading-relaxed">{d}</p><Link href={h} className={LINK}>לפתוח</Link></li>)}</ul></main>;
}
