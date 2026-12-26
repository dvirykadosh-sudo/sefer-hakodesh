import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { countOf } from "@/lib/count";
import { ROOTS, rootHits } from "@/lib/roots";
type Props = { params: Promise<{ r: string }>; searchParams: Promise<{ p?: string }> };
const get = async (p: Props["params"]) => { let r = ""; try { r = decodeURIComponent((await p).r); } catch { /* כתובת שבורה */ } const i = ROOTS.findIndex((x) => x.r === r); return i < 0 ? null : { i, root: ROOTS[i], h: rootHits(r)! }; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = await get(params); if (!x) return { title: "השורש לא נמצא" };
  const title = `השורש ${[...x.root.r].join("־")}`, description = `${x.root.m}. ${countOf(x.h.total, "הופעות")} בתנ״ך.`;
  return { title, description, openGraph: { title, description, images: [ogPage("/roots")] } };
}
const PER = 50;
export default async function RootPage({ params, searchParams }: Props) {
  const x = await get(params); if (!x) notFound();
  const { root, h, i } = x, pages = Math.ceil(h.verses.length / PER), p = Math.min(pages, Math.max(1, Math.floor(Number((await searchParams).p) || 1))), max = Math.max(...h.books.map((b) => b.n)), near = [ROOTS[i - 1], ROOTS[i + 1]];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={[...root.r].join("־")} d={`${root.m}. ${countOf(h.total, "הופעות")} ב־${countOf(h.verses.length, "פסוקים")}.`} up={{ href: "/roots", label: "מילון שורשים" }} />
      <section className="mt-10" aria-labelledby="fam"><h2 id="fam" className="font-serif text-3xl font-bold">משפחת המילים</h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-serif text-2xl" data-root-forms>{h.forms.slice(0, 40).map(([f, n]) => <li key={f}>{f}{n > 1 && <small className="ms-1 font-sans text-base text-muted">{n}</small>}</li>)}</ul>
        {h.forms.length > 40 && <details className="mt-3"><summary className="min-h-11 cursor-pointer py-2 text-accent">עוד {h.forms.length - 40} צורות</summary><p className="font-serif text-xl leading-loose">{h.forms.slice(40).map(([f]) => f).join(", ")}</p></details>}
        {root.n && <p className="mt-4 text-muted">{root.n}</p>}</section>
      <section className="mt-12" aria-labelledby="bk"><h2 id="bk" className="font-serif text-3xl font-bold">באילו ספרים</h2>
        <ul className="mt-3 grid gap-x-10 sm:grid-cols-2">{h.books.filter((b) => b.n).map((b) => <li key={b.he} className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-3 py-1.5 text-lg"><span>{b.he}</span><span aria-hidden className="h-2 rounded bg-surface-2"><span className="block h-full rounded bg-accent" style={{ width: `${Math.max(2, (b.n / max) * 100)}%` }} /></span><span className="tabular-nums">{b.n}</span></li>)}</ul></section>
      <section className="mt-12" id="v" aria-labelledby="vs"><h2 id="vs" className="font-serif text-3xl font-bold">כל הפסוקים</h2>
        <ul className="mt-2 divide-y divide-line">{h.verses.slice((p - 1) * PER, p * PER).map((v) => <li key={v.ref}><Link href={`/study/${v.ref}`} className="block py-4 hover:text-accent"><span className="font-serif text-2xl leading-loose">{v.text}</span><span className="mt-1 block text-muted">{v.he}</span></Link></li>)}</ul>
        {pages > 1 && <nav aria-label="עמודים" className="no-print mt-6 flex items-center gap-6 text-lg">{p > 1 && <Link className="inline-flex min-h-11 items-center text-accent underline underline-offset-4" href={`?p=${p - 1}#v`}>הקודמים</Link>}<span>עמוד {p} מתוך {pages}</span>{p < pages && <Link className="inline-flex min-h-11 items-center text-accent underline underline-offset-4" href={`?p=${p + 1}#v`}>הבאים</Link>}</nav>}</section>
      <nav aria-label="שורשים סמוכים" className="no-print mt-12 flex justify-between border-t border-line pt-4 text-lg">{near.map((r, k) => r ? <Link key={r.r} href={`/roots/${r.r}`} className="inline-flex min-h-11 items-center text-accent">{k ? "הבא" : "הקודם"}: {[...r.r].join("־")}</Link> : <span key={k} />)}</nav>
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">הצורות נאספו לפי אותיות השורש ונוקו ביד משמות פרטיים וממילים אחרות שנכתבות באותן אותיות. ייתכן שנשארה טעות בודדת.</p>
    </main>
  );
}
