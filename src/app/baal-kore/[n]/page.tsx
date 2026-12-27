import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { PARASHOT } from "@/data/parashot";
import { countOf } from "@/lib/count";
import { readerNotes, type At } from "@/lib/reader-notes";
import { hebNumeral } from "@/lib/story-labels";
type Props = { params: Promise<{ n: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PARASHOT.map((_, i) => ({ n: String(i + 1) }));
const get = async (p: Props["params"]) => { const { n } = await p; return /^\d{1,2}$/.test(n) ? readerNotes(Number(n)) : null; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const x = await get(params); if (!x) return { title: "הפרשה לא נמצאה" };
  const title = `הכנה לקריאה: ${x.p.he}`, description = "קרי וכתיב, טעמים נדירים ומילים שנכתבות אותו דבר ונקראות אחרת.";
  return { title, description, openGraph: { title, description, images: [ogPage("/baal-kore")] } };
}
const Ref = ({ a }: { a: At }) => <Link href={`/study/${a.ref}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{hebNumeral(a.c)}, {hebNumeral(a.v)}</Link>;
const H = "font-serif text-3xl font-bold", ROW = "grid grid-cols-[1fr_1fr_5rem] items-center gap-4 border-b border-line py-2 font-serif text-2xl";
export default async function KorePage({ params }: Props) {
  const x = await get(params), n = Number((await params).n); if (!x) notFound();
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={x.p.he} d={`${countOf(x.verses, "פסוקים")}. מה כדאי לבדוק לפני הקריאה.`} up={{ href: "/baal-kore", label: "הכנה לבעל קורא" }} />
      <div className="no-print mt-4 flex flex-wrap items-center gap-6"><PrintButton label="הדפסה" /><Link href={`/scroll?p=${n}&a=0`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">הפרשה בלי ניקוד</Link></div>
      <section className="mt-10" data-kri={x.kri.length}><h2 className={H}>כתוב כך, קוראים אחרת</h2>
        {x.kri.length ? <ul className="mt-3">{x.kri.map((k, i) => <li key={i} className={ROW}><span><small className="block font-sans text-base text-muted">בספר</small>{k.k}</span><span><small className="block font-sans text-base text-muted">קוראים</small>{k.q}</span><Ref a={k} /></li>)}</ul> : <p className="mt-2 text-lg text-muted">אין בפרשה קרי וכתיב.</p>}</section>
      {x.rare.length > 0 && <section className="mt-12"><h2 className={H}>טעמים נדירים</h2><ul className="mt-3">{x.rare.map((r, i) => <li key={i} className={ROW}><span className="font-sans text-xl">{r.name}</span><span>{r.w}</span><Ref a={r} /></li>)}</ul></section>}
      <section className="mt-12" data-pairs={x.pairs.length}><h2 className={H}>אותן אותיות, קריאה אחרת</h2><p className="mt-2 max-w-2xl text-lg text-muted">בטור הראשון הקריאה הרגילה בפרשה. בשני הקריאה הנדירה, ומקומה. בספר התורה שתיהן נראות זהות.</p>
        <ul className="mt-3">{x.pairs.map((r, i) => <li key={i} className={ROW}><span className="text-muted">{r.a}</span><span className="font-bold">{r.b}</span><Ref a={r.at} /></li>)}</ul></section>
      <nav aria-label="פרשות סמוכות" className="no-print mt-12 flex justify-between border-t border-line pt-4 text-lg">{[n - 1, n + 1].map((k) => PARASHOT[k - 1] ? <Link key={k} href={`/baal-kore/${k}`} className="inline-flex min-h-11 items-center text-accent">{PARASHOT[k - 1].he}</Link> : <span key={k} />)}</nav>
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">הרשימה נבנתה מנוסח המסורה ששמור באתר. היא עוזרת בהכנה, ואינה במקום תיקון קוראים ומורה.</p>
    </main>
  );
}
