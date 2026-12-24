import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SiddurReader from "@/components/siddur/SiddurReader";
import { bare, getService, getSiddur, segments } from "@/lib/siddur";

type Props = { params: Promise<{ service: string }> };
export const generateStaticParams = () => getSiddur().groups.map((g) => ({ service: g.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getService((await params).service);
  return g ? { title: `${g.he}, סידור עדות המזרח`, description: `${g.he} בנוסח עדות המזרח, מנוקד, עם סימון התוספות של היום.` } : {};
}

export default async function ServicePage({ params }: Props) {
  const g = getService((await params).service);
  if (!g) notFound();
  const all = getSiddur().groups;
  const at = all.indexOf(g);
  let b = 0;
  let omer = 0;
  const isOmer = g.id === "counting-of-the-omer";
  const parts = g.parts.map((p) => {
    const start = b++;
    const segs = segments(p).filter((s, i) => !(i < 3 && s.kind === "title" && (i === 0 || bare(s.html) === bare(p.he))));
    return { p, start, segs: segs.map((s) => {
      if (isOmer && s.kind === "ins" && /(ניסן|אייר|סיון|סיוון)/.test(s.html)) omer++;
      return { ...s, b: b++, omer: isOmer && omer ? omer : undefined };
    }) };
  });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/siddur", label: "סידור עדות המזרח" }, { label: g.he }]} />
      <h1 className="text-center font-serif text-6xl font-bold sm:text-7xl">{g.he}</h1>
      <SiddurReader id={g.id} he={g.he} parts={parts.map(({ p, start }) => ({ id: p.id, he: p.he, b: start }))}>
        {parts.map(({ p, start, segs }) => (
          <section key={p.id} id={p.id} data-part aria-labelledby={`h-${p.id}`}>
            <h2 id={`h-${p.id}`} className="sd-h" data-b={start}>{p.he}</h2>
            {segs.map((s) =>
              s.kind === "title" ? <h3 key={s.b} className="sd-h3" data-b={s.b}>{s.html}</h3> : <p key={s.b} data-b={s.b} data-k={s.kind} data-sm={s.small || undefined} data-cond={s.cond ?? undefined} data-omer={s.omer} dangerouslySetInnerHTML={{ __html: s.html }} />,
            )}
          </section>
        ))}
      </SiddurReader>
      <nav aria-label="תפילות סמוכות" className="no-print mt-20 flex justify-between gap-4 border-t border-line pt-6 font-serif text-xl font-bold">
        {all[at - 1] ? <Link href={`/siddur/${all[at - 1].id}`} className="py-2 hover:text-accent">→ {all[at - 1].he}</Link> : <span />}
        {all[at + 1] ? <Link href={`/siddur/${all[at + 1].id}`} className="py-2 hover:text-accent">{all[at + 1].he} ←</Link> : <span />}
      </nav>
      <p className="mt-8 text-center text-sm text-muted">הנוסח: מהדורת Shaliehsaboo, מתוך Sefaria, ברישיון CC0. סימון התוספות לפי היום נעשה בחישוב, ובכל ספק שואלים רב. יש בדף שמות קדושים: דף מודפס טעון גניזה.</p>
    </main>
  );
}
