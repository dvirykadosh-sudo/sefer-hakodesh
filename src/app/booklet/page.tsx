import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { HOLIDAYS, KID, parashot, type Kid } from "@/lib/alon";
import { softName } from "@/lib/puzzles";

const description = "חוברת עבודה מוכנה להדפסה לכל חומש או לחגים: סיפור, פסוק, שאלות ושורות לכתיבה.";
export const metadata: Metadata = { title: "חוברות לימוד", description, openGraph: { title: "חוברות לימוד", description, images: [ogPage("/booklet")] } };

export default async function BookletPage({ searchParams }: { searchParams: Promise<{ b?: string | string[]; a?: string | string[]; m?: string | string[] }> }) {
  const s = await searchParams, all = parashot();
  const books = [...new Set(all.map((p) => p.book))], key = typeof s.b === "string" && s.b === "hagim", answers = s.a === "1", marks = s.m === "1";
  const book = books.find((b) => b === s.b) ?? books[0];
  const units: { id: string; he: string; k: Kid }[] = key ? HOLIDAYS.map((h) => ({ id: h.id, he: h.he, k: h.kid })) : all.filter((p) => p.book === book).map((p) => ({ id: p.id, he: `פרשת ${p.he}`, k: KID[p.id] }));
  const title = key ? "חגי ישראל" : `חומש ${book}`;
  const line = <span className="mt-1 block h-9 border-b border-line" aria-hidden />;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "חוברות לימוד" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">חוברות לימוד</h1><p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>
        <form className="mt-6 flex flex-wrap items-end gap-3" key={`${title}${answers}${marks}`}><label>חוברת<select name="b" defaultValue={key ? "hagim" : book} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{books.map((b) => <option key={b} value={b}>{b}</option>)}<option value="hagim">חגי ישראל</option></select></label><label className="inline-flex min-h-12 items-center gap-2"><input type="checkbox" name="a" value="1" defaultChecked={answers} className="h-5 w-5" /> מהדורת מורה, עם תשובות</label><label className="inline-flex min-h-12 items-center gap-2"><input type="checkbox" name="m" value="1" defaultChecked={marks} className="h-5 w-5" /> סימני חיתוך לבית דפוס</label><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">הכנה</button><PrintButton label="הדפסת החוברת" primary /></form></div>
      {marks && <style>{`@media print { @page ws { size: 222mm 309mm; margin: 20mm; marks: crop; } .cropm { display: block !important; } }`}</style>}
      {marks && [0, 1, 2, 3].map((i) => <i key={i} className={`cropm cropm-${i}`} aria-hidden />)}
      <div className="ws mt-10" data-booklet>
        <div className="font-serif text-5xl font-bold">{title}</div><p className="mt-2 text-xl">חוברת עבודה{answers ? ", מהדורת מורה" : ""}</p>{!answers && <p className="mt-6 text-xl">שם: ____________________ כיתה: ________</p>}
        <h2 className="mt-8 font-serif text-3xl font-bold">תוכן העניינים</h2><ol className="mt-3 columns-2 list-decimal ps-6 text-lg leading-loose">{units.map((u) => <li key={u.id}><a href={`#${u.id}`} className="hover:text-accent">{u.he}</a></li>)}</ol>
        {units.map((u) => (
          <section key={u.id} id={u.id} className="ws-key mt-16 scroll-mt-24 border-t border-line pt-8 print:border-0 print:pt-0" aria-labelledby={`h-${u.id}`}>
            <h2 id={`h-${u.id}`} className="font-serif text-4xl font-bold">{u.he}</h2>
            <p className="mt-4 text-lg leading-loose">{u.k.a} {u.k.b}</p>
            <h3 className="mt-5 font-bold">פסוק להעתקה</h3><p className="text-source mt-1 text-2xl">{softName(String(u.k.v[3]))}</p>{!answers && line}{!answers && line}
            <h3 className="mt-5 font-bold">שאלות</h3><ol className="mt-1 list-decimal ps-6 text-lg">{u.k.q.map(([q, a]) => <li key={q} className="mt-2">{q}{answers ? <b className="ms-2">{a}</b> : line}</li>)}</ol>
            <h3 className="mt-5 font-bold">לחשוב ולכתוב</h3><p className="text-lg">{u.k.d}</p>{!answers && <>{line}{line}{line}</>}
            <p className="mt-5 text-lg"><b>לעשות השבוע:</b> {u.k.m}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
