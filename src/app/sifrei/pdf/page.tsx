import { ogPage } from "@/lib/og";
import Icon from "@/components/ui/Icon";
import type { Metadata } from "next";
import { smallCover } from "@/lib/covers";
import Link from "next/link";
import FileButtons from "@/components/ui/FileButtons";
import { MONTHS, YEAR } from "@/lib/halacha-year";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getBook, getIndex, getPdfs, pdfLabel } from "@/lib/sifrei";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei/pdf")] }, title: "הורדת ספרי הקודש, PDF ו-Word", description: "כל ספרי הקודש לקריאה ולהדפסה: ספרים שלמים ב-PDF, וכל פרשה וההלכה היומית גם ב-Word." };

export default function PdfIndexPage() {
  const idx = getIndex();
  const pdfs = getPdfs();
  if (!idx) return null;
  const seen = new Set<string>();
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "הורדת PDF" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">הורדת הספרים</h1>
      <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">ספרים שלמים ב-PDF, וכל פרשה גם ב-Word שאפשר לערוך. בכל הקבצים כריכה, וברובם גם תוכן עניינים.</p>
      {idx.sections.map((s) => (
        <section key={s.id} className="mt-8" aria-labelledby={`pdf-${s.id}`}>
          <h2 id={`pdf-${s.id}`} className="font-serif text-3xl font-bold">{s.he}</h2>
          <ul className="mt-4 border-t border-line">
            {s.books.map((bk) => {
              const vols = pdfs.books[bk.code] ?? [];
              const fresh = vols.filter((v) => !seen.has(v));
              vols.forEach((v) => seen.add(v));
              const book = bk.parashot ? getBook(bk.code) : null;
              return (
                <li key={bk.code} className="flex items-start gap-5 border-b border-line py-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {bk.cover && <img src={smallCover(bk.cover)} alt="" width={76} height={108} loading="lazy" className="h-27 w-19 shrink-0 rounded object-cover" />}
                  <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-2xl font-bold"><Link href={`/sifrei/${bk.code}`} className="hover:text-accent">{bk.he}</Link></h3>
                  {vols.length === 0 && <p className="text-sm text-muted">אין קובץ PDF זמין.</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {vols.map((n) => (
                      <a key={n} href={`/pdf/${n}.pdf`} download={`${n}.pdf`} className="press rounded-xl border border-line px-3 py-1.5 text-sm font-semibold hover:border-accent">
                        <Icon name="doc" /> {pdfLabel(n, vols)} <span className="text-xs text-muted">({pdfs.files[n]} מ״ב)</span>
                      </a>
                    ))}
                  </div>
                  {fresh.length === 0 && vols.length > 0 && !bk.parashot && <p className="mt-1 text-xs text-muted">הכרכים משותפים לכמה ספרים.</p>}
                  {book && (
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-semibold text-accent">כל פרשה בנפרד ({book.parashot.length})</summary>
                      <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
                        {book.parashot.map((p) => {
                          const f = pdfs.parashot[`${bk.code}/${p.id}`];
                          return f ? (
                            <li key={p.id} className="flex items-center justify-between gap-3 border-b border-line"><Link href={`/sifrei/${bk.code}/${p.id}`} prefetch={false} className="py-2 font-serif text-lg font-bold hover:text-accent">{p.he}</Link><span className="flex gap-1">{([["PDF", `/pdf/${f}.pdf`, "pdf"], ["Word", `/word/${f}.docx`, "docx"]] as const).map(([t, href, ext]) => <a key={t} href={href} download={`${f}.${ext}`} aria-label={`פרשת ${p.he} ב-${t}`} className="inline-flex min-h-11 items-center px-3 font-semibold text-accent underline underline-offset-4">{t}</a>)}</span></li>
                          ) : null;
                        })}
                      </ul>
                    </details>
                  )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <section className="mt-12" aria-labelledby="pdf-hy" data-pdf-halacha>
        <h2 id="pdf-hy" className="font-serif text-3xl font-bold"><Link href="/halacha/year" className="hover:text-accent">הלכה יומית לשנת {YEAR}</Link></h2>
        <div className="mt-4 flex flex-wrap gap-2"><FileButtons file="halacha-5787" he="הלכה יומית, הספר השלם" print={false} /></div>
        <ul className="mt-4 grid gap-x-8 border-t border-line sm:grid-cols-2">
          {MONTHS.map((m) => <li key={m.id} className="flex items-center justify-between gap-3 border-b border-line"><Link href={`/halacha/year/${m.id}`} className="py-2 font-serif text-lg font-bold hover:text-accent">{m.he}</Link><span className="flex gap-1">{([["PDF", "pdf", "pdf"], ["Word", "word", "docx"]] as const).map(([t, dir, ext]) => <a key={t} href={`/${dir}/halacha-${m.id}.${ext}`} download={`halacha-${m.id}.${ext}`} aria-label={`הלכה יומית לחודש ${m.he} ב-${t}`} className="inline-flex min-h-11 items-center px-3 font-semibold text-accent underline underline-offset-4">{t}</a>)}</span></li>)}
        </ul>
      </section>
    </main>
  );
}
