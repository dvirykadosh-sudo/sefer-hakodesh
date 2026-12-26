import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PickQuiz from "@/components/school/PickQuiz";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import LIST from "@/data/sayings.json";
import { softName } from "@/lib/puzzles";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";
const description = "ניבים מהתנ״ך שאנחנו אומרים בכל יום: מה הם אומרים היום, והפסוק המלא שממנו באו.";
export const metadata: Metadata = { title: "ניבים מהתנ״ך", description, openGraph: { title: "ניבים מהתנ״ך", description, images: [ogPage("/sayings")] } };
const refOf = (r: string) => { const [b, c, v] = r.split("."); return `${heRefFromUrl(`${b}.${c}`)}, ${toHebrewNumeral(Number(v))}`; };
export default function SayingsPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/words", label: "מילים" }, { label: "ניבים מהתנ״ך" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מדברים תנ״ך</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{LIST.length} ניבים שעברו מהפסוק אל השפה של היום.</p>
      <PickQuiz title="מאיפה זה?" ask="באיזה מקום בתנ״ך כתוב?" pairs={LIST.map((s) => ({ q: s.p, a: refOf(s.r) }))} />
      <ul className="mt-10 grid gap-x-12 md:grid-cols-2" data-sayings>{LIST.map((s) => <li key={s.r + s.p} className="break-inside-avoid border-b border-line py-6"><h2 className="font-serif text-3xl font-bold">{s.p}</h2><p className="mt-2 text-lg leading-relaxed">{s.m}</p><p className="text-source mt-2 text-lg text-muted">{softName(s.v)}</p><Link prefetch={false} href={`/study/${s.r}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{refOf(s.r)}</Link></li>)}</ul>
      <div className="no-print mt-10"><PrintButton label="הדפסת הרשימה" /></div>
    </main>
  );
}
