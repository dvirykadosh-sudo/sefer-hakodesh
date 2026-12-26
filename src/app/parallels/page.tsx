import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PrintButton from "@/components/school/PrintButton";
import { align, PARALLELS, rangeHe, type PRow, type Word } from "@/lib/parallels";
import { studyHref } from "@/lib/refs";

const description = "סיפורים, שירות ומזמורים שכתובים פעמיים בתנ״ך, זה מול זה, עם סימון של כל מילה שונה.";
type Props = { searchParams: Promise<{ p?: string }> };
const find = async (sp: Props["searchParams"]) => { const { p } = await sp; return PARALLELS.find((x) => x.id === p) ?? PARALLELS[0]; };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = await find(searchParams), title = `${p.he}, פעמיים בתנ״ך`;
  return { title, description, openGraph: { title, description, images: [ogPage("/parallels")] } };
}
const Words = ({ w }: { w: Word[] }) => <>{w.map(([t, d], i) => <span key={i}>{d === 2 ? <mark className="par-diff">{t}</mark> : d === 1 ? <span className="par-spell">{t}</span> : t}{t.endsWith("־") ? "" : " "}</span>)}</>;
const Side = ({ v }: { v?: PRow["a"] }) => (v ? <p className="text-source text-xl sm:text-2xl"><Link href={studyHref(v.ref)} className="me-2 font-sans text-sm font-semibold text-accent hover:underline">{v.he}</Link><Words w={v.words} /></p> : <p className="self-center text-center text-muted">אין כאן פסוק מקביל</p>);

export default async function ParallelsPage({ searchParams }: Props) {
  const p = await find(searchParams), { rows, same, total } = align(p);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/pesukim", label: "כלי פסוקים" }, { label: "פעמיים בתנ״ך" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">פעמיים בתנ״ך</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">יש סיפורים ומזמורים שכתובים בשני מקומות. כאן הם זה מול זה, וכל מילה שונה מסומנת.</p>
      <nav aria-label="בחירת סיפור" className="no-print -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {PARALLELS.map((x) => <Link key={x.id} href={`/parallels?p=${x.id}`} scroll={false} aria-current={x.id === p.id ? "page" : undefined} className="press inline-flex min-h-11 shrink-0 items-center rounded-lg border border-line bg-surface px-4 text-lg aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:text-bg">{x.he}</Link>)}
      </nav>
      <section className="mt-10" data-parallel={p.id}>
        <h2 className="font-serif text-4xl font-bold sm:text-5xl">{p.he}</h2>
        <p className="mt-2 text-lg text-muted">{p.note}. {Math.round((same / total) * 100)}% מהמילים משותפות לשני המקומות.</p>
        <p className="mt-3 flex flex-wrap gap-x-6"><span><mark className="par-diff">מילה שונה</mark></span><span><span className="par-spell">אותה מילה, כתיב אחר</span></span></p>
        <div className="par-head mt-6 grid grid-cols-2 gap-4 border-b-2 border-accent pb-2 font-serif text-lg font-bold sm:gap-10 sm:text-2xl"><p>{rangeHe(p.a)}</p><p>{rangeHe(p.b)}</p></div>
        <div className="divide-y divide-line">{rows.map((r, i) => <div key={i} className="grid grid-cols-2 gap-4 py-4 sm:gap-10"><Side v={r.a} /><Side v={r.b} /></div>)}</div>
      </section>
      <div className="no-print mt-8"><PrintButton label="הדפסה" /></div>
      <p className="mt-10 max-w-2xl leading-relaxed text-muted">היישור נעשה לפי דמיון המילים. הבדלים בניקוד ובטעמים אינם מסומנים. על רבים מההבדלים עמדו המפרשים: לוחצים על מספר הפסוק ורואים את הפירושים. הנוסח: מקרא על פי המסורה, CC BY-SA.</p>
    </main>
  );
}
