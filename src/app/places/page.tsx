import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { PLACES_AZ } from "@/data/places";
import { cardVerse } from "@/lib/tanakh-sets";

const description = "מקומות התנ״ך לפי הא״ב: מה המקום, ופסוק שבו הוא נזכר.";
export const metadata: Metadata = { title: "מקומות במקרא", description, openGraph: { title: "מקומות במקרא", description, images: [ogPage("/places")] } };
export default function PlacesPage() {
  const key = (s: string) => s.replace(/^ה(?=ירדן)/, ""), l = [...PLACES_AZ].sort((a, b) => key(a[0]).localeCompare(key(b[0]), "he")), abc = [...new Set(l.map((x) => key(x[0])[0]))];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מקומות במקרא" d={description} scene="path" />
      <nav aria-label="לפי אות" className="mt-8 flex flex-wrap gap-1">{abc.map((c) => <a key={c} href={`#l-${c}`} className="press inline-flex h-12 w-12 items-center justify-center rounded-lg border border-line font-serif text-2xl font-bold hover:border-accent">{c}</a>)}</nav>
      {abc.map((c) => <section key={c} id={`l-${c}`} className="mt-12 scroll-mt-24"><h2 className="font-serif text-5xl font-bold text-gold">{c}</h2><ul className="divide-y divide-line">{l.filter((x) => key(x[0])[0] === c).map(([n, d, at]) => { const p = cardVerse(at); return <li key={n} className="py-5" data-place><h3 className="font-serif text-3xl font-bold">{n}</h3><p className="text-lg text-muted">{d}</p>{p && <Link href={`/study/${p.ref}`} className="mt-2 block hover:text-accent"><span className="font-serif text-2xl leading-loose">{p.verses[0].t}</span><span className="block text-muted">{p.he}</span></Link>}</li>; })}</ul></section>)}
      <p className="mt-10 text-lg">את המסעות עצמם אפשר לראות ב<Link href="/maps" className="text-accent underline underline-offset-4">מפות</Link>.</p>
    </main>
  );
}
