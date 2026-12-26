import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import MinArt from "@/components/moadim/MinArt";
import PrintButton from "@/components/school/PrintButton";
import { MINIM } from "@/data/moadim";

const description = "מה בודקים באתרוג, בלולב, בהדס ובערבה, עם ציור לכל מום.";
export const metadata: Metadata = { title: "בחירת ארבעת המינים", description, openGraph: { title: "בחירת ארבעת המינים", description, images: [ogPage("/minim")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function MinimPage() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><TopHead t="בחירת ארבעת המינים" d={description} up={{ href: "/holidays/sukkot", label: "סוכות" }} />
    {MINIM.map((m) => <section key={m.id} className="border-b border-line py-10" data-min style={{ breakInside: "avoid" }}><h2 className="font-serif text-4xl font-bold">{m.t}</h2><div className="mt-5 grid gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-5"><figure className="border-b-4 border-gold pb-3"><MinArt id={m.id} k={0} label={`${m.t} נאה`} /><figcaption className="text-lg leading-relaxed"><b className="block font-serif text-xl">מה מחפשים</b>{m.good}</figcaption></figure>{m.bad.map(([t, x], i) => <figure key={t}><MinArt id={m.id} k={i + 1} label={`${m.t}: ${t}`} /><figcaption className="text-lg leading-relaxed"><b className="block font-serif text-xl">{t}</b>{x}</figcaption></figure>)}</div><p className="mt-3"><Link href={`/study/${m.ref}`} className={LINK}>שולחן ערוך על ה{m.t}</Link></p></section>)}
    <p className="mt-6 max-w-2xl text-lg leading-relaxed">הציורים מראים מה לחפש, והם אינם פסק. דין היום הראשון חמור מדין שאר הימים. לפני שקונים מראים לרב או למבין.</p><div className="no-print mt-4"><PrintButton label="הדפסה, לקחת לשוק" /></div></main>;
}
