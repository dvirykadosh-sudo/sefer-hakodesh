import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { PLACES_AZ } from "@/data/places";
import { LIVES } from "@/data/sage-lives";
import { TIMELINE } from "@/data/timeline";
import { knownCommentators } from "@/lib/commentators";
import { softName } from "@/lib/puzzles";
import { verseRef } from "@/lib/tanakh-local";

const description = "מקלידים עיר, ארץ, אדם או תקופה, ורואים מה קרה שם ומי חי שם.";
export const metadata: Metadata = { title: "חיפוש לפי מקום ותקופה", description, openGraph: { title: "חיפוש לפי מקום ותקופה", description, images: [ogPage("/where")] } };
export const dynamic = "force-static";
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const he = new Map(knownCommentators().map((c) => [c.en, c.he])), towns = new Map<string, { slug: string; he: string; x: string }[]>();
  for (const [slug, l] of Object.entries(LIVES)) if (he.has(slug)) for (const [p, , x] of l.s) towns.set(p, [...(towns.get(p) ?? []), { slug, he: he.get(slug)!, x }]);
  const items = [
    ...TIMELINE.flatMap((e) => e.items.map((i) => ({ k: `t${e.h}${i.t}${i.y}`, s: `${e.h} ${i.t} ${i.x} ${i.y}`, el: <article className="border-b border-line py-4"><p className="text-muted">{e.h}, {i.y}</p><h2 className="font-serif text-2xl font-bold">{i.t}</h2><p className="max-w-2xl leading-relaxed">{i.x}</p>{i.href && <Link href={i.href} className={A}>לקרוא</Link>}</article> }))),
    ...PLACES_AZ.map(([n, x, [b, c, v]]) => { const r = `${b.replace(/ /g, "_")}.${c}.${v}`; return { k: `p${n}`, s: `${n} ${x} מקום תנך`, el: <article className="border-b border-line py-4"><p className="text-muted">מקום בתנ״ך</p><h2 className="font-serif text-2xl font-bold">{n}</h2><p className="max-w-2xl leading-relaxed">{x}</p><Link href={`/study/${r}`} className={A}>{softName(verseRef(r))}</Link></article> }; }),
    ...[...towns].map(([p, l]) => ({ k: `c${p}`, s: `${p} ${l.map((x) => `${x.he} ${x.x}`).join(" ")} חכמים מפרשים`.replace(/[״׳]/g, ""), el: <article className="border-b border-line py-4"><p className="text-muted">חכמים שחיו כאן</p><h2 className="font-serif text-2xl font-bold">{p}</h2><ul>{l.map((x) => <li key={x.slug}><Link href={`/commentators/${encodeURIComponent(x.slug)}`} className={A}>{x.he}</Link><span className="ms-2">{x.x}</span></li>)}</ul></article> })),
  ];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="לפי מקום ותקופה" d={description} scene="land" />
      <FilterList label="מקום, תקופה או שם" unit="תוצאות" className="mt-4 border-t border-line" items={items} />
      <p className="mt-8 flex flex-wrap gap-x-6"><Link href="/timeline" className={A}>ציר הזמן</Link><Link href="/places" className={A}>המקומות על המפה</Link></p>
    </main>
  );
}
