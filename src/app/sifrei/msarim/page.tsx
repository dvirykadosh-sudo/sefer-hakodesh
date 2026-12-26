import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getIndex } from "@/lib/sifrei";
import { bookMeta, essayHref, getEssays, unitTitle } from "@/lib/sifrei-enrich";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei/msarim")] }, title: "המסרים של כל התנ״ך", description: "המסר של כל מאמר בספרי הקודש, פרק אחר פרק." };
type Props = { searchParams: Promise<{ book?: string }> };

export default async function MessagesPage({ searchParams }: Props) {
  const code = (await searchParams).book;
  const book = code && bookMeta(code) ? code : "gn";
  const list = getEssays().essays.filter((e) => e.c === book && e.m);
  const units = [...new Set(list.map((e) => e.u))];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { href: `/sifrei/${book}`, label: bookMeta(book)!.he }, { label: "המסרים" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">המסרים של ספר {bookMeta(book)?.he}</h1>
      <p className="mt-2 text-muted">{list.length} מסרים. מתאים לחזרה מהירה על הספר ולדבר תורה קצר.</p>
      <form className="mt-6 flex items-end gap-3">
        <label className="grid gap-1 text-sm">ספר<select name="book" defaultValue={book} className="min-h-11 rounded-lg border px-3 text-base">{getIndex()?.sections.map((s) => <optgroup key={s.id} label={s.he}>{s.books.map((b) => <option key={b.code} value={b.code}>{b.he}</option>)}</optgroup>)}</select></label>
        <button className="press min-h-11 rounded-lg bg-accent px-6 font-semibold text-bg">מעבר</button>
      </form>
      {units.map((u) => (
        <section key={u} className="cv-auto mt-12">
          <h2 className="font-serif text-3xl font-bold"><Link href={`/sifrei/${book}/${u}`} prefetch={false} className="hover:text-accent">{unitTitle(book, u)}</Link></h2>
          <ol className="ur-msgs">
            {list.filter((e) => e.u === u).map((e) => <li key={e.i}><p>{e.m}</p><Link href={essayHref(e)} prefetch={false}>{e.t}</Link></li>)}
          </ol>
        </section>
      ))}
    </main>
  );
}
