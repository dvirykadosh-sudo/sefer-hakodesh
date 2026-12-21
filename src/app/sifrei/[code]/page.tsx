import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import VisitedMark from "@/components/sifrei/VisitedMark";
import PdfButtons from "@/components/sifrei/PdfButtons";
import { getBook, getIndex, getPdfs, hebNum, isTorah } from "@/lib/sifrei";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = getBook((await params).code);
  if (!b) return { title: "ספר לא נמצא" };
  return { title: `${b.he} — ספרי הקודש`, description: `ספר ${b.he}: ${isTorah(b) ? `${b.parashot.length} פרשות` : `${b.chapters.length} פרקים`} עם פתיחה, מאמרים והמסר לכל יחידה.` };
}

export default async function SifrBookPage({ params }: Props) {
  const b = getBook((await params).code);
  if (!b) notFound();
  const meta = getIndex()?.sections.flatMap((s) => s.books).find((x) => x.code === b.code);
  const torah = isTorah(b);
  const words = meta?.words ?? 0;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: b.he }]} />
      <header className="mt-4 flex flex-wrap items-start gap-6">
        {b.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={b.cover} alt={`כריכת ספר ${b.he}`} width={260} height={368} className="w-44 rounded-xl border-2 border-line shadow-lg sm:w-56" />
        )}
        <div className="min-w-0 flex-1">
          <h1 className="orn-h font-serif text-5xl font-bold">{b.he}</h1>
          <p className="mt-2 text-muted">
            {torah ? `${b.parashot.length} פרשות` : `${b.chapters.length} פרקים`} · כ-{Math.max(1, Math.round(words / 200 / 60))} שעות קריאה
          </p>
          <PdfButtons code={b.code} he={b.he} />
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={`/book/${b.en}`} className="press rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">📜 הטקסט והמפרשים</Link>
            <Link href={`/sifrei/${b.code}/${torah ? b.parashot[0].id : b.chapters[0]?.ch}`} className="press rounded-xl border-2 border-accent bg-accent-soft px-4 py-2 text-sm font-bold text-accent">התחל לקרוא ›</Link>
          </div>
        </div>
      </header>
      {torah ? (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {b.parashot.map((p) => (
            <li key={p.id}>
              <Link href={`/sifrei/${b.code}/${p.id}`} className="press group block overflow-hidden rounded-2xl border-2 border-line bg-surface transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
                {p.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover} alt={`כריכת פרשת ${p.he}`} width={520} height={735} loading="lazy" className="aspect-[520/735] w-full object-cover" />
                )}
                <div className="px-3 py-2">
                  <div className="font-serif text-lg font-bold">פרשת {p.he}</div>
                  <div className="text-xs text-muted">{hebNum(p.from[0])}׳:{hebNum(p.from[1])} · {p.items.length} פרקים <VisitedMark code={b.code} unit={p.id} /></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ol className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {b.chapters.map((c) => (
            <li key={c.ch}>
              <Link href={`/sifrei/${b.code}/${c.ch}`} className="press flex h-full items-baseline gap-3 rounded-2xl border-2 border-line bg-surface px-4 py-3 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
                <span className="font-serif text-2xl font-bold text-gold">{hebNum(c.ch)}</span>
                <span className="min-w-0 flex-1 truncate font-serif text-lg" title={c.opening}>{c.opening || `פרק ${hebNum(c.ch)}`}</span>
                <VisitedMark code={b.code} unit={String(c.ch)} />
                <span className="text-xs text-muted">{c.blocks.filter((x) => x.essay).length} מאמרים</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
