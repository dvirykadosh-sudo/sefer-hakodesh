import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { MISHLEI } from "@/data/mishlei";
import { hebrewDateParts } from "@/lib/lashon";
import { parseIso, todayIso } from "@/lib/halacha-days";
import { passage } from "@/lib/tanakh-sets";

export const dynamic = "force-dynamic";
const description = "פסוק ממשלי לכל יום, ופסוקים לפי מידה: דיבור, סבלנות, חריצות, ענווה, נתינה ועוד.";
export const metadata: Metadata = { title: "משלי לפי מידות", description, openGraph: { title: "משלי לפי מידות", description, images: [ogPage("/mishlei")] } };
export default function MishleiPage() {
  const all = MISHLEI.flatMap((m) => m.v.map((v) => ({ m: m.t, v }))), h = hebrewDateParts(parseIso(todayIso())!), at = Math.floor(parseIso(todayIso())!.getTime() / 86_400_000) % all.length, today = all[at], tp = passage("Proverbs", today.v[0], today.v[1], today.v[1]);
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PageScene name="olive" />
      <Breadcrumbs items={[{ label: "משלי לפי מידות" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">משלי לפי מידות</h1>
      {tp && <section className="mt-10 border-y border-line py-10 text-center" aria-label="הפסוק של היום" data-mishlei-today><p className="text-lg text-muted">{h ? `${h.text}, ` : ""}{today.m}</p><p className="mx-auto mt-3 max-w-2xl font-serif text-4xl font-bold leading-[1.7] sm:text-5xl sm:leading-[1.7]">{tp.verses[0].t}</p><p className="mt-3"><Link href={`/study/${tp.ref}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{tp.he}, עם המפרשים</Link></p></section>}
      {MISHLEI.map((m) => <section key={m.t} className="mt-12"><h2 className="font-serif text-3xl font-bold">{m.t}</h2><ul className="mt-2 divide-y divide-line">{m.v.map(([c, v]) => { const p = passage("Proverbs", c, v, v); return p && <li key={p.ref}><Link href={`/study/${p.ref}`} className="block py-4 hover:text-accent"><span className="font-serif text-2xl leading-loose">{p.verses[0].t}</span> <span className="text-muted">{p.he}</span></Link></li>; })}</ul></section>)}
    </main>
  );
}
