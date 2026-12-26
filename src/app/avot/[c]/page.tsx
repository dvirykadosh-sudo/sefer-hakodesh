import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Listen from "@/components/school/Listen";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { AVOT } from "@/data/avot";
import { mishnahText, slugOf, tractate } from "@/lib/mishnah-local";
import { softName } from "@/lib/puzzles";
import { hebNumeral } from "@/lib/story-labels";
type P = { params: Promise<{ c: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => AVOT.map((_, i) => ({ c: String(i + 1) }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const title = `פרקי אבות, פרק ${hebNumeral(+(await params).c)}`, description = "ביאור קצר ומעשה לכל משנה בפרק."; return { title, description, openGraph: { title, description, images: [ogPage("/avot")] } }; }
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default async function AvotChapter({ params }: P) {
  const c = +(await params).c, b = tractate("Pirkei_Avot"), notes = AVOT[c - 1]; if (!b || !notes) notFound(); const text = mishnahText(b)[c - 1];
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t={`פרקי אבות, פרק ${hebNumeral(c)}`} d="המשנה, ביאור קצר ומעשה להיום." up={{ href: "/avot", label: "פרקי אבות" }} />
    <Listen target="[data-avot-list]" />
    <div data-avot-list className="mt-8 border-t border-line">{text.map((t, i) => <section key={i} id={`m${i + 1}`} data-avot className="grid gap-x-12 gap-y-3 border-b border-line py-7 md:grid-cols-[1.4fr_1fr]"><div><h2 className="text-lg font-bold text-gold">משנה {hebNumeral(i + 1)}</h2><p className="font-serif text-2xl leading-[1.95]">{softName(t.replace(/<[^>]+>/g, ""))}</p><Link href={`/study/${slugOf(b)}.${c}.${i + 1}`} className={`${LINK} no-print`}>עם המפרשים</Link></div><div className="border-s-2 border-gold ps-5 text-lg leading-relaxed"><p>{notes[i][0]}</p><p className="mt-3"><b>מעשה: </b>{notes[i][1]}</p></div></section>)}</div>
    <nav aria-label="פרקים סמוכים" className="no-print mt-6 flex justify-between text-lg">{c > 1 ? <Link href={`/avot/${c - 1}`} className={LINK}>פרק {hebNumeral(c - 1)}</Link> : <span />}{c < 6 ? <Link href={`/avot/${c + 1}`} className={LINK}>פרק {hebNumeral(c + 1)}</Link> : <span />}</nav><div className="no-print mt-4"><PrintButton label="הדפסת הפרק" /></div></main>;
}
