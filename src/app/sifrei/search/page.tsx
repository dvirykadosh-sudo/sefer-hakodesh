import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getIndex, stripNikud } from "@/lib/sifrei";
import { searchEssays } from "@/lib/sifrei-enrich";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei/search")] }, title: "חיפוש בספרי הקודש" };
type Props = { searchParams: Promise<{ q?: string; section?: string; book?: string }> };

function mark(text: string, q: string) {
  const ws = stripNikud(q).trim().split(" ").filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!ws.length) return text;
  return text.split(new RegExp(`(${ws.join("|")})`, "g")).map((p, i) => (i % 2 ? <mark key={i} className="rounded-sm bg-[var(--search)] text-ink">{p}</mark> : p));
}

export default async function SifreiSearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 60);
  const { hits, total, byBook } = q ? searchEssays(q, { section: sp.section || undefined, code: sp.book || undefined }) : { hits: [], total: 0, byBook: [] };
  const codes = new Map((getIndex()?.sections ?? []).flatMap((s) => s.books).map((b) => [b.he, b.code]));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "חיפוש" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">חיפוש בספרי הקודש</h1>
      <form className="mt-6 flex flex-wrap gap-2" role="search">
        <input name="q" type="search" defaultValue={q} required minLength={2} aria-label="חיפוש" className="min-h-12 min-w-0 flex-1 rounded-lg border px-4 text-lg" />
        <select name="section" defaultValue={sp.section ?? ""} aria-label="חלק בתנ״ך" className="min-h-12 rounded-lg border px-3"><option value="">כל התנ״ך</option>{getIndex()?.sections.map((s) => <option key={s.id} value={s.id}>{s.he}</option>)}</select>
        <button className="press rounded-lg bg-accent px-6 font-semibold text-bg">חיפוש</button>
      </form>
      {q && (
        <p className="mt-5 text-muted" role="status">
          {total ? `${total.toLocaleString("he-IL")} פסקאות עם ״${q}״${total > hits.length ? `. מוצגות ${hits.length} הראשונות` : ""}` : `אין פסקאות עם ״${q}״. נסו מילה אחת, או בלי אותיות שימוש.`}
        </p>
      )}
      {byBook.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-x-5" aria-label="לפי ספר">
          {byBook.slice(0, 14).map(([he, n]) => <li key={he}><Link href={`/sifrei/search?q=${encodeURIComponent(q)}&book=${codes.get(he)}`} className="inline-block py-1.5 text-accent underline-offset-4 hover:underline">{he} ({n})</Link></li>)}
        </ul>
      )}
      <ul className="mt-6 border-t border-line">
        {hits.map((h, i) => (
          <li key={i} className="cv-auto border-b border-line">
            <Link href={`/sifrei/${h.code}/${h.unit}#b${h.i}`} prefetch={false} className="group block py-4">
              <span className="text-sm text-muted">{h.book}, {h.label}</span>
              {h.essay && <span className="block font-serif text-lg font-bold group-hover:text-accent">{h.essay}</span>}
              <span className="mt-1 block font-serif text-lg leading-relaxed text-muted">{mark(h.snippet, q)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
