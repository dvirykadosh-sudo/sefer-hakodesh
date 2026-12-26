import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene, { serviceScene } from "@/components/ui/PageScene";
import RetryButton from "@/components/RetryButton";
import PrayerPart from "@/components/siddur/PrayerPart";
import SiddurReader from "@/components/siddur/SiddurReader";
import { getMachzor, type MachzorService } from "@/lib/machzor-books";
import { loadService } from "@/lib/machzor";
import { sefariaSiteUrl } from "@/lib/text-utils";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string; service: string }> };
/** שם התפילה עם החג שלה, במחזור שיש בו כמה חגים */
const full = (s: MachzorService) => (s.g ? `${s.he}, ${s.g}` : s.he);
const find = async (params: Props["params"]) => {
  const { id, service } = await params;
  const book = getMachzor(id);
  const at = book?.services.findIndex((s) => s.id === service) ?? -1;
  return book && at >= 0 ? { book, at, s: book.services[at] } : null;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await find(params);
  return f ? { openGraph: { images: [ogPage("/machzor")] }, title: `${full(f.s)}, ${f.book.he}`, description: `${full(f.s)} מתוך ${f.book.he}, נוסח עדות המזרח.` } : {};
}

export default async function MachzorServicePage({ params }: Props) {
  const f = await find(params);
  if (!f) notFound();
  const { book, at, s } = f;
  let b = 0;
  const parts = (await loadService(book, s)).map((p, i) => ({ id: `p${i + 1}`, he: p.he, start: b++, segs: p.segs.map((g) => ({ ...g, b: b++ })) }));
  const near = (i: number) => (book.services[i] ? { href: `/machzor/${book.id}/${book.services[i].id}`, he: book.services[i].g === s.g ? book.services[i].he : full(book.services[i]) } : undefined);
  const [prev, next] = [near(at - 1), near(at + 1)];
  const scene = serviceScene(book.id, s.id);
  const missing = parts.filter((p) => !p.segs.length);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {scene && <PageScene name={scene} />}
      <div data-crumbs><Breadcrumbs items={[{ href: "/machzor", label: "מחזור" }, { href: `/machzor/${book.id}`, label: book.he }, { label: s.he }]} /></div>
      {s.g && <p className="text-center text-xl font-semibold text-muted">{s.g}</p>}
      <h1 className="text-balance text-center font-serif text-5xl font-bold sm:text-7xl">{s.he}</h1>
      {missing.length === parts.length ? (
        <div className="mx-auto mt-10 max-w-xl rounded-lg border border-line bg-surface p-6 text-center"><p className="mb-3">הנוסח לא נטען כרגע מ-Sefaria.</p><RetryButton /></div>
      ) : (
        <>
          {missing.length > 0 && <div className="mx-auto mt-6 max-w-xl rounded-lg border border-line bg-surface p-5 text-center" role="alert"><p className="mb-3">חלק מהתפילה לא נטען: {missing.map((p) => p.he).join(", ")}.</p><RetryButton /></div>}
          <SiddurReader id={`machzor/${book.id}/${s.id}`} he={`${full(s)}, ${book.he}`} bookHe={book.he} daily={false} kavanot={parts.some((p) => p.segs.some((g) => g.html.includes("sd-kav")))} parts={parts.map((p) => ({ id: p.id, he: p.he, b: p.start }))} prev={prev} next={next}>
            {parts.map((p) => <PrayerPart key={p.id} {...p} />)}
          </SiddurReader>
        </>
      )}
      <nav aria-label="תפילות סמוכות" className="sd-outside no-print mt-20 flex justify-between gap-4 border-t border-line pt-6 font-serif text-xl font-bold">
        {prev ? <Link href={prev.href} className="py-2 hover:text-accent">→ {prev.he}</Link> : <span />}
        {next ? <Link href={next.href} className="py-2 hover:text-accent">{next.he} ←</Link> : <span />}
      </nav>
      <p className="sd-outside mt-8 text-center text-sm text-muted">הנוסח מתוך {book.url && !(book.id === "selichot" && at === 0) ? <><a href={book.url} target="_blank" rel="noopener noreferrer" className="underline">{book.version}</a>, ברישיון <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.he" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 4.0</a>, עם חלוקה לפסקאות שלנו{s.parts.some(([r]) => r.startsWith("sid:")) && ". חלק מהקטעים מהסידור שבאתר"}{s.parts.some(([r]) => /^[A-Z]/.test(r)) && <>. קטעים בודדים נטענים מ-<a href={sefariaSiteUrl(book.en)} target="_blank" rel="noopener noreferrer" className="underline">Sefaria</a></>}</> : <><a href={sefariaSiteUrl(book.en)} target="_blank" rel="noopener noreferrer" className="underline">Sefaria</a>, מהדורת <bdi>{book.version}</bdi></>}. בכל ספק שואלים רב. יש בדף שמות קדושים: דף מודפס טעון גניזה.</p>
    </main>
  );
}
