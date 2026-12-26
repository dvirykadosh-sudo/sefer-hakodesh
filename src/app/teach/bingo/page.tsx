import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot } from "@/lib/alon";
import { rng, shuffle, softName } from "@/lib/puzzles";
import { bingo } from "@/lib/quiz-build";

const description = "לוחות בינגו ממילות הפרשות ופסוקים לסידור, מוכנים להדפסה.";
export const metadata: Metadata = { title: "בינגו וסידור פסוקים", description, openGraph: { title: "בינגו וסידור פסוקים", description, images: [ogPage("/teach/bingo")] } };

export default async function BingoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams, all = parashot(), books = [...new Set(all.map((p) => p.book))];
  const book = books.find((b) => b === q.b) ?? books[0], n = [6, 12, 24, 36].find((x) => String(x) === q.n) ?? 6, s = typeof q.s === "string" && /^\d{1,4}$/.test(q.s) ? Number(q.s) : 1;
  const list = all.filter((p) => p.book === book), words = [...new Set(list.flatMap((p) => KID[p.id].w))], boards = bingo(words, n, `${book}-${s}`);
  const r = rng(`v-${book}-${s}`), verses = list.map((p) => ({ he: p.he, w: softName(KID[p.id].v[3]).replace(/[׃:]/g, "").split(/\s+/).filter(Boolean) })).filter((v) => v.w.length > 3);
  const box = "mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3";
  return (
    <main id="teach" className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "בינגו וסידור פסוקים" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">בינגו וסידור פסוקים</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description} המורה קורא רמז או מילה מהרשימה, והתלמידים מסמנים.</p>
        <form className="mt-6 flex flex-wrap items-end gap-3"><label>חומש<select key={book} name="b" defaultValue={book} className={box}>{books.map((b) => <option key={b}>{b}</option>)}</select></label><label>לוחות<select key={n} name="n" defaultValue={n} className={box}>{[6, 12, 24, 36].map((x) => <option key={x}>{x}</option>)}</select></label><input type="hidden" name="s" value={(s % 9999) + 1} /><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">לוחות חדשים</button><PrintButton label="הדפסה" primary /></form></div>
      <div className="ws mt-8" data-bingo>
        <div className="grid gap-8 sm:grid-cols-2 print:grid-cols-2">{boards.map((b, i) => <section key={i} className="break-inside-avoid" aria-label={`לוח ${i + 1}`}><h2 className="mb-2 font-serif text-xl font-bold">בינגו, חומש {book}. לוח {i + 1}</h2><ul className="grid grid-cols-4 border-s border-t border-current">{b.map((w) => <li key={w} className="!mb-0 flex min-h-16 items-center justify-center border-b border-e border-current p-1 text-center font-serif text-lg font-bold">{w}</li>)}</ul></section>)}</div>
        <section className="ws-key mt-10"><h2 className="font-serif text-2xl font-bold">רשימת המילים למורה</h2><p className="mt-2 columns-2 text-lg sm:columns-4 print:columns-4">{words.map((w) => <span key={w} className="block">☐ {w}</span>)}</p></section>
        <section className="mt-10 break-before-page"><h2 className="font-serif text-2xl font-bold">סדרו את הפסוק</h2><p className="mt-1">המילים התערבבו. כתבו את הפסוק בסדר הנכון.</p><ol className="mt-4" data-order>{verses.map((v) => <li key={v.he} className="mb-6 break-inside-avoid"><p><b>פרשת {v.he}:</b> <span className="font-serif text-xl">{shuffle(v.w, r).join(" / ")}</span></p><p aria-hidden className="mt-8 border-b border-current" /></li>)}</ol></section>
        <section className="mt-10 break-before-page"><h2 className="font-serif text-2xl font-bold">תשובות</h2><ul className="mt-3">{verses.map((v) => <li key={v.he} className="mb-2"><b>{v.he}:</b> {v.w.join(" ")}</li>)}</ul></section>
      </div>
    </main>
  );
}
