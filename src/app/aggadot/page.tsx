import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import data from "@/data/aggadot.json";
import { heRefFromUrl, studyHref } from "@/lib/refs";
const description = "אגדות התלמוד לפי נושא: משלים, מעשים ומאמרים ידועים, וכל אחד עם המקום שבו הוא כתוב.";
export const metadata: Metadata = { title: "משלים ומעשים בתלמוד", description, openGraph: { title: "משלים ומעשים בתלמוד", description, images: [ogPage("/aggadot")] } };
interface Agg { k: string; r: string; a: string; t: string; x: string; s: string; n: number }
const KIND: Record<string, string> = { מ: "משלים", מע: "מעשים", ב: "מאמרים" };
type Props = { searchParams: Promise<{ k?: string; s?: string }> };
export default async function AggadotPage({ searchParams }: Props) {
  const p = await searchParams, all = data as Agg[], topics = [...new Set(all.map((x) => x.s))].sort((a, b) => a.localeCompare(b, "he")), k = p.k && KIND[p.k] ? p.k : "", s = p.s && topics.includes(p.s) ? p.s : "";
  const l = all.filter((x) => (!k || x.k === k) && (!s || x.s === s)), href = (a: string, b: string) => `/aggadot${a || b ? `?${new URLSearchParams({ ...(a && { k: a }), ...(b && { s: b }) })}` : ""}`;
  const link = (on: boolean) => `inline-flex min-h-11 items-center ${on ? "font-bold text-ink underline decoration-gold decoration-2 underline-offset-8" : "text-muted hover:text-accent"}`;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="משלים ומעשים בתלמוד" d={description} scene="two-ways" />
      <nav aria-label="סוג" className="mt-8 flex flex-wrap gap-x-6 text-xl">{["", ...Object.keys(KIND)].map((x) => <Link key={x} scroll={false} href={href(x, s)} aria-current={x === k ? "page" : undefined} className={link(x === k)}>{x ? KIND[x] : "הכול"}</Link>)}</nav>
      <nav aria-label="נושא" className="mt-2 flex flex-wrap gap-x-5 text-lg">{["", ...topics].map((x) => <Link key={x} scroll={false} href={href(k, x)} aria-current={x === s ? "page" : undefined} className={link(x === s)}>{x || "כל הנושאים"}</Link>)}</nav>
      <FilterList key={k + s} label="חיפוש" unit="קטעים" className="mt-6 border-t border-line" items={l.map((x) => ({ k: x.r + x.t, s: `${x.t} ${x.x} ${x.s} ${x.a}`, el: <article className="border-b border-line py-7" data-agg><h2 className="font-serif text-3xl font-bold">{x.t}</h2><p className="mt-2 max-w-2xl text-lg leading-relaxed">{x.x}</p><p className="mt-2 flex flex-wrap items-center gap-x-4 text-muted"><Link href={`${studyHref(x.r)}${x.n ? `.${x.n}` : ""}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{heRefFromUrl(x.r)}</Link><span>מתחיל בערך ב״{x.a}״</span></p></article> }))} />
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">הסיכומים נכתבו כאן בקיצור. את הסיפור המלא, בלשונו, קוראים בדף עצמו.</p>
    </main>
  );
}
