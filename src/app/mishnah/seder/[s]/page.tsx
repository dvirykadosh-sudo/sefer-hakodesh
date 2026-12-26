import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookCover from "@/components/ui/BookCover";
import PageScene, { SEDER_SCENE } from "@/components/ui/PageScene";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { countOf } from "@/lib/count";
import { mishnahText, slugOf, tractateNotes, TRACTATES } from "@/lib/mishnah-local";

const SEDARIM: [string, string, string][] = [["zeraim", "סדר זרעים", "מצוות התלויות בארץ: פאה, תרומות, מעשרות ושביעית. בראשו מסכת ברכות."], ["moed", "סדר מועד", "השבת והחגים."], ["nashim", "סדר נשים", "קידושין, כתובה, נדרים וגירושין."], ["nezikin", "סדר נזיקין", "דיני ממונות, בתי הדין, ומוסר אבות."], ["kodashim", "סדר קדשים", "הקרבנות, המקדש ומידותיו, והשחיטה."], ["taharot", "סדר טהרות", "דיני טומאה וטהרה, ומקוואות."]];
type P = { params: Promise<{ s: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SEDARIM.map(([s]) => ({ s }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const s = (await params).s, y = SEDARIM.find((q) => q[0] === s); return y ? { openGraph: { images: [ogPage("/mishnah/seder")] }, title: y[1], description: y[2] } : {}; }
export default async function SederPage({ params }: P) {
  const s = (await params).s, i = SEDARIM.findIndex((q) => q[0] === s); if (i < 0) notFound();
  const [, he, d] = SEDARIM[i], l = TRACTATES.filter((b) => b.group === he), texts = l.map(mishnahText);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8" data-seder={s}>
      <div className="sdr"><PageScene name={SEDER_SCENE[he]} /><h1>{he}</h1></div>
      <Breadcrumbs items={[{ href: "/mishnah", label: "המשנה" }, { label: he }]} />
      <p className="mt-6 max-w-2xl font-serif text-2xl leading-relaxed">{d}</p>
      <p className="mt-2 text-lg text-muted">{countOf(l.length, "מסכתות")}, {countOf(texts.reduce((n, t) => n + t.length, 0), "פרקים")}, {countOf(texts.flat().reduce((n, t) => n + t.length, 0), "משניות")}.</p>
      <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">{l.map((b) => <li key={b.en}><Link href={`/mishnah/${slugOf(b)}`} className="group flex gap-5"><span className="w-24 shrink-0"><BookCover en={b.en} he={b.he} corpus={b.corpus} group={b.group} /></span><span><b className="font-serif text-2xl group-hover:text-accent">{b.he}</b><span className="mt-1 line-clamp-4 block text-muted">{tractateNotes(b)?.i}</span></span></Link></li>)}</ul>
      <nav aria-label="סדרים סמוכים" className="mt-14 flex justify-between border-t border-line pt-6 font-serif text-xl font-bold">{SEDARIM[i - 1] ? <Link href={`/mishnah/seder/${SEDARIM[i - 1][0]}`} className="hover:text-accent">→ {SEDARIM[i - 1][1]}</Link> : <span />}{SEDARIM[i + 1] && <Link href={`/mishnah/seder/${SEDARIM[i + 1][0]}`} className="hover:text-accent">{SEDARIM[i + 1][1]} ←</Link>}</nav>
    </main>
  );
}
