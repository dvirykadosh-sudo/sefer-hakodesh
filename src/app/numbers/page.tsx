import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { NUMBERS, numberHits } from "@/lib/tanakh-numbers";
import { findBook } from "@/lib/catalog";

const description = "שבע, ארבעים, שבעים: כל הפסוקים שהמספר כתוב בהם, לפי ספרים.";
export const metadata: Metadata = { title: "מספרים בתנ״ך", description, openGraph: { title: "מספרים בתנ״ך", description, images: [ogPage("/numbers")] } };
export default async function NumbersPage({ searchParams }: { searchParams: Promise<{ n?: string; b?: string }> }) {
  const q = await searchParams, n = Number(q.n ?? 7), d = NUMBERS.find((x) => x.n === n), b = q.b && findBook(q.b) ? q.b : undefined, r = numberHits(n, b);
  if (!d || !r) notFound();
  const P = "press inline-flex min-h-12 items-center rounded-lg border border-line px-4 text-lg hover:border-accent aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:text-bg", max = Math.max(...r.books.map((x) => x.n)), of = b ? r.books.find((x) => x.en === b)?.n ?? 0 : r.total;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead t="מספרים בתנ״ך" d={description} scene="vineyard" />
      <nav aria-label="בחירת מספר" className="mt-8 flex flex-wrap gap-2">{NUMBERS.map((x) => <Link key={x.n} href={`/numbers?n=${x.n}`} scroll={false} aria-current={x.n === n ? "page" : undefined} className={P}>{x.t}</Link>)}</nav>
      <section className="mt-10" data-numbers={r.total}><p className="font-serif text-8xl font-bold leading-none text-gold sm:text-9xl">{n}</p><p className="mt-3 text-xl">{d.d}</p><p className="mt-1 text-lg text-muted">כתוב ב־{r.total.toLocaleString("he-IL")} פסוקים, כולל כחלק ממספר גדול יותר.</p></section>
      <h2 className="mt-10 font-serif text-3xl font-bold">לפי ספרים</h2>
      <ul className="mt-3 grid gap-x-10 sm:grid-cols-2">{r.books.map((x) => <li key={x.en}><Link href={x.en === b ? `/numbers?n=${n}` : `/numbers?n=${n}&b=${encodeURIComponent(x.en)}`} scroll={false} aria-current={x.en === b ? "true" : undefined} className="grid min-h-11 grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-lg hover:text-accent aria-[current]:font-bold aria-[current]:text-accent"><span>{x.he}</span><span aria-hidden className="h-2 rounded-full bg-gold" style={{ width: `${Math.max(3, (x.n / max) * 100)}%` }} /><span className="tabular-nums">{x.n}</span></Link></li>)}</ul>
      <h2 className="mt-12 font-serif text-3xl font-bold">{b ? r.books.find((x) => x.en === b)?.he ?? "הפסוקים" : "הפסוקים"}</h2>
      {of > r.verses.length && <p className="mt-1 text-muted">{r.verses.length} הראשונים. לבחירת ספר מסוים, לחצו עליו ברשימה.</p>}
      <ul className="mt-2 divide-y divide-line">{r.verses.map((v) => <li key={v.ref}><Link href={`/study/${v.ref}`} className="block py-4 hover:text-accent"><span className="font-serif text-2xl leading-loose">{v.t}</span><span className="mt-1 block text-muted">{v.he}</span></Link></li>)}</ul>
    </main>
  );
}
