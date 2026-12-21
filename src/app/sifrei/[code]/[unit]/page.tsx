import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import RichText from "@/components/sifrei/RichText";
import ReaderTools from "@/components/sifrei/ReaderTools";
import { getBook, getPdfs, hebNum, isTorah, unitList } from "@/lib/sifrei";
import { countWords, readingMinutes } from "@/lib/extras";

type Props = { params: Promise<{ code: string; unit: string }> };

function resolve(code: string, unit: string) {
  const b = getBook(code);
  if (!b) return null;
  const list = unitList(b);
  const i = list.findIndex((u) => u.id === unit);
  if (i < 0) return null;
  return { b, list, i };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code, unit } = await params;
  const r = resolve(code, unit);
  if (!r) return { title: "לא נמצא" };
  return { title: `${r.b.he} — ${r.list[r.i].title}`, description: `${r.list[r.i].title} בספר ${r.b.he}: פתיחה, מאמרים והמסר.` };
}

export default async function SifrUnitPage({ params }: Props) {
  const { code, unit } = await params;
  const r = resolve(code, unit);
  if (!r) notFound();
  const { b, list, i } = r;
  const torah = isTorah(b);
  const prev = list[i - 1];
  const next = list[i + 1];
  const parasha = torah ? b.parashot[i] : null;
  const chapter = torah ? null : b.chapters[i];
  const pdf = parasha ? getPdfs().parashot[`${b.code}/${parasha.id}`] : null;
  const words = (parasha ? parasha.items.flatMap((it) => it.blocks) : chapter?.blocks ?? []).reduce((n, bl) => n + countWords([bl.x]), 0);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { href: `/sifrei/${b.code}`, label: b.he }, { label: list[i].title }]} />
      <header className="mt-4 text-center">
        <h1 className="orn-h font-serif text-5xl font-bold">{list[i].title}</h1>
        <p className="mt-1 text-muted">{b.he}{parasha ? ` · ${parasha.items.length} פרקים` : ""} · כ-{readingMinutes(words, 200)} דק׳ קריאה</p>
        <ReaderTools code={b.code} unit={list[i].id} title={list[i].title} bookHe={b.he} />
        {pdf && (
          <p className="mt-3 sifrei-noprint" data-parasha-pdf>
            <a href={`/pdf/${pdf}.pdf`} download={`${pdf}.pdf`} className="press inline-block rounded-xl border-2 border-accent bg-accent-soft px-4 py-2 text-sm font-bold text-accent">📄 הורד את הפרשה כ-PDF</a>
          </p>
        )}
        {chapter && (
          <p className="mt-3 sifrei-noprint">
            <Link href={`/study/${b.en}.${chapter.ch}`} className="press inline-block rounded-xl border-2 border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-accent">📜 לטקסט ולמפרשים של הפרק</Link>
          </p>
        )}
      </header>
      <article className="mt-8" lang="he" dir="rtl">
        {parasha ? (
          parasha.items.map((it) => (
            <section key={`${it.ch}${it.part}`} className="mb-12" aria-label={`פרק ${hebNum(it.ch)}`}>
              <h2 className="font-serif text-3xl font-bold text-gold">
                פרק {hebNum(it.ch)}
                {it.part === "a" && " (תחילתו)"}
                {it.part === "b" && " (המשכו)"}
              </h2>
              {it.opening && <p className="mb-4 font-serif text-lg text-muted">{it.opening}</p>}
              <RichText blocks={it.blocks} />
              <p className="sifrei-noprint mt-2 text-center"><Link href={`/study/${b.en}.${it.ch}`} className="text-sm text-accent underline decoration-dotted underline-offset-4">הטקסט והמפרשים של פרק {hebNum(it.ch)}</Link></p>
            </section>
          ))
        ) : (
          <>
            {chapter?.opening && <p className="mb-4 text-center font-serif text-xl text-muted">{chapter.opening}</p>}
            <RichText blocks={chapter?.blocks ?? []} />
          </>
        )}
      </article>
      <nav aria-label="ניווט בין יחידות" className="sifrei-noprint mt-10 grid grid-cols-2 gap-3">
        {next ? <Link href={`/sifrei/${b.code}/${next.id}`} rel="next" className="press rounded-2xl border-2 border-accent bg-accent-soft px-4 py-3 text-start font-bold text-accent">‹ {next.title}</Link> : <span />}
        {prev ? <Link href={`/sifrei/${b.code}/${prev.id}`} rel="prev" className="press rounded-2xl border-2 border-line bg-surface px-4 py-3 text-end font-semibold hover:border-accent">{prev.title} ›</Link> : <span />}
      </nav>
    </main>
  );
}
