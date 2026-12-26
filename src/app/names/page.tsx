import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { NAME_REASONS, PLACE_REASONS } from "@/data/name-reasons";
import { cardVerse } from "@/lib/tanakh-sets";

const description = "למה קראו לו כך? שמות של אנשים ומקומות שהתנ״ך עצמו מסביר, עם הפסוק.";
export const metadata: Metadata = { title: "שמות שהתנ״ך מסביר", description, openGraph: { title: "שמות שהתנ״ך מסביר", description, images: [ogPage("/names")] } };
export default function NamesPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="שמות שהתנ״ך מסביר" d={description} scene="pasture" />
      {([["אנשים", NAME_REASONS], ["מקומות", PLACE_REASONS]] as const).map(([t, l]) => <section key={t} className="mt-12"><h2 className="font-serif text-4xl font-bold">{t}</h2><ul className="mt-2 divide-y divide-line">{l.map(([n, b, c, v]) => { const p = cardVerse([b, c, v]); return p && <li key={n} data-name><Link href={`/study/${p.ref}`} className="grid gap-x-8 py-5 hover:text-accent sm:grid-cols-[9rem_1fr]"><b className="font-serif text-3xl text-gold">{n}</b><span><span className="font-serif text-2xl leading-loose">{p.verses[0].t}</span><span className="block text-muted">{p.he}</span></span></Link></li>; })}</ul></section>)}
    </main>
  );
}
