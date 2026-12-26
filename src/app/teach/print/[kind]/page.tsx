import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import { FlagSheets, GreetingSheet } from "@/components/teach/Handmade";
import { SchoolForm } from "@/components/teach/School";
import { ArrowPages, Folds, MemoryCards, MiddaPage, MIDDOT, Mishkan, Poster, Summer, TablePage, WordCards } from "@/components/teach/Sheets";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { parashot } from "@/lib/alon";
import { todayIso } from "@/lib/halacha-days";
import { hdate, utc } from "@/lib/hebrew-year";
import { hebrewMonthName } from "@/lib/month-names";
import { PRINTS, printOf } from "@/lib/teach-prints";
import { weekParasha } from "@/lib/week-parasha";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ kind: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = printOf((await params).kind);
  return d ? { title: d.t, description: d.x, openGraph: { title: d.t, description: d.x, images: [ogPage("/teach/print")] } } : {};
}
const EN: Record<string, string> = { "בראשית": "Genesis", "שמות": "Exodus", "ויקרא": "Leviticus", "במדבר": "Numbers", "דברים": "Deuteronomy" };

export default async function TeachPrintPage({ params, searchParams }: Props) {
  const { kind } = await params, sp = await searchParams, d = printOf(kind);
  if (!d) notFound();
  const all = parashot(), books = [...new Set(all.map((p) => p.book))], cur = d.by === "p" ? (await weekParasha().catch(() => null))?.p.id : undefined;
  const p = all.find((x) => x.id === sp.p) ?? all.find((x) => x.id === cur) ?? all[0], book = books.find((b) => b === sp.b) ?? books[0], n = Math.min(99, Math.max(0, Number.parseInt(String(sp.n ?? "0"), 10) || 0));
  const m = MIDDOT.find((x) => x.m === sp.m)?.m ?? hdate(utc(todayIso())).m.replace(/^Adar.*/, "Adar");
  const box = "mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3 text-lg";
  return (
    <main id="tprint" className="mx-auto max-w-5xl px-4 py-8">
      <div className="no-print">
        <Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: d.t }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{d.t}</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{d.x}</p>
        <div className="mt-6 flex flex-wrap items-end gap-3">
          {d.by && <form className="flex flex-wrap items-end gap-3">
            {d.by === "p" && <label>פרשה<select key={p.id} name="p" defaultValue={p.id} className={box}>{books.map((b) => <optgroup key={b} label={b}>{all.filter((x) => x.book === b).map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</optgroup>)}</select></label>}
            {d.by === "b" && <label>חומש<select key={book} name="b" defaultValue={book} className={box}>{books.map((b) => <option key={b}>{b}</option>)}</select></label>}
            {d.by === "m" && <label>חודש<select key={m} name="m" defaultValue={m} className={box}>{MIDDOT.map((x) => <option key={x.m} value={x.m}>{hebrewMonthName({ y: 5785, m: x.m, d: 1 })}: {x.t}</option>)}</select></label>}
            <button className="btn btn-2">הכנה</button></form>}
          <PrintButton label="הדפסה" primary />
          {d.next && <Link href={`/teach/print/${kind}?p=${p.id}&n=${n + 1}`} scroll={false} className="btn btn-2" data-tp-next>גיליון אחר</Link>}
        </div>
        {d.head && <SchoolForm />}
        {d.how && <p className="tch-note">{d.how}</p>}
      </div>
      <div className="tpw" data-tprint={kind}>
        {kind === "poster" && <Poster p={p} />}{kind === "words" && <WordCards p={p} />}{kind === "memory" && <MemoryCards p={p} />}{kind === "folds" && <Folds p={p} />}{kind === "mishkan" && <Mishkan />}
        {kind === "flags" && <FlagSheets />}{kind === "greeting" && <GreetingSheet />}{kind === "midda" && <MiddaPage m={m} />}{kind === "table" && <TablePage p={p} n={n} />}{kind === "arrow" && <ArrowPages p={p} n={n} />}
        {kind === "summer" && <Summer book={book} en={EN[book]} list={all.filter((x) => x.book === book)} />}
      </div>
      <nav className="no-print mt-14" aria-label="דפים נוספים להדפסה"><h2 className="font-serif text-3xl font-bold">עוד להדפסה</h2><ul className="tch-more">{PRINTS.filter((x) => x.id !== kind).map((x) => <li key={x.id}><Link href={`/teach/print/${x.id}`}>{x.t}</Link></li>)}</ul></nav>
    </main>
  );
}
