import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import RetryButton from "@/components/RetryButton";
import { LIVE_BOOKS } from "@/data/live-texts";
import { localText } from "@/lib/local-texts";
import { getLiveText } from "@/lib/sefaria";
import { sefariaSiteUrl } from "@/lib/text-utils";

export const revalidate = 86400;
type Props = { params: Promise<{ id: string; n: string }> };
const find = async (params: Props["params"]) => {
  const { id, n } = await params;
  const book = LIVE_BOOKS.find((x) => x.id === id);
  const i = Number(n);
  const part = Number.isInteger(i) ? book?.parts[i - 1] : undefined;
  return book && part ? { book, part, i } : null;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await find(params);
  return { openGraph: { images: [ogPage("/texts")] }, title: f ? `${f.part[2] ? `${f.part[2]}, ` : ""}${f.part[1]} · ${f.book.he}` : "ספר" };
}

export default async function LivePartPage({ params }: Props) {
  const f = await find(params);
  if (!f) notFound();
  const { book, part, i } = f;
  const refs = part[0].split("|").map((r) => `${book.en}, ${r}`);
  const ref = refs[refs.length - 1];
  const saved = localText(book.id, i);
  const got = saved ? [saved] : await Promise.all(refs.map((r) => getLiveText(r))).catch(() => null);
  const data = got && { paragraphs: got.flatMap((g) => g.paragraphs), version: got[got.length - 1].version };
  const nav = (
    <nav aria-label="מעבר בין החלקים" className="no-print flex justify-between gap-3">
      {i > 1 ? <Link href={`/texts/${book.id}/${i - 1}`} className="press rounded-lg border border-line px-4 py-2 hover:border-accent">→ {book.parts[i - 2][1]}</Link> : <span />}
      {i < book.parts.length ? <Link href={`/texts/${book.id}/${i + 1}`} className="press rounded-lg bg-accent px-4 py-2 font-semibold text-bg">{book.parts[i][1]} ←</Link> : <span />}
    </nav>
  );
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ href: `/texts/${book.id}`, label: book.he }, { label: part[1] }]} />
      {part[2] && <p className="mt-2 text-muted">{part[2]}</p>}
      <h1 className="font-serif text-4xl font-bold">{part[1]}</h1>
      {data?.paragraphs.length ? (
        <>
          <div className={`text-source sefaria-html mt-6 space-y-4 ${book.id === "haggadah" ? "live-prayer" : ""}`} data-live-text>
            {data.paragraphs.map((h, k) => <p key={k} dangerouslySetInnerHTML={{ __html: h }} />)}
          </div>
          <p className="mt-8 text-sm text-muted">
            {saved ? "הטקסט מתוך " : "הטקסט נטען מ-"}<a href={sefariaSiteUrl(ref)} target="_blank" rel="noopener noreferrer" className="underline">Sefaria</a>. מהדורה: <bdi>{data.version}</bdi>{saved && <>, רישיון <bdi>{saved.license}</bdi></>}.
          </p>
        </>
      ) : (
        <div className="mt-6 rounded-lg border border-line bg-surface p-6"><p>הטקסט לא נטען כרגע מ-Sefaria.</p><RetryButton /></div>
      )}
      <div className="mt-6">{nav}</div>
    </main>
  );
}
