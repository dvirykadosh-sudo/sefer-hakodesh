import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { searchAll } from "@/lib/sifrei";

export const metadata: Metadata = { title: "חיפוש בספרי הקודש" };

type Props = { searchParams: Promise<{ q?: string }> };

function mark(text: string, q: string) {
  const t = q.trim();
  if (t.length < 2) return text;
  const i = text.indexOf(t);
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-[var(--search)] px-0.5 text-ink">{text.slice(i, i + t.length)}</mark>
      {text.slice(i + t.length)}
    </>
  );
}

export default async function SifreiSearchPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").slice(0, 60);
  const hits = q ? searchAll(q) : [];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "חיפוש" }]} />
      <h1 className="orn-h mt-3 font-serif text-4xl font-bold">חיפוש בספרי הקודש</h1>
      <form className="mt-4 flex gap-2" role="search">
        <input name="q" type="search" defaultValue={q} required minLength={2} aria-label="חיפוש" className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 font-serif text-lg outline-none focus:border-accent" />
        <button className="press rounded-2xl border-2 border-accent bg-accent-soft px-5 font-bold text-accent">חפש</button>
      </form>
      {q && (
        <p className="mt-4 text-sm text-muted" role="status">
          {hits.length ? `נמצאו ${hits.length}${hits.length >= 60 ? "+" : ""} תוצאות עבור ״${q}״` : `לא נמצאו תוצאות עבור ״${q}״`}
        </p>
      )}
      <ul className="mt-3 space-y-3">
        {hits.map((h, i) => (
          <li key={i}>
            <Link href={`/sifrei/${h.code}/${h.unit}`} className="press block rounded-2xl border-2 border-line bg-surface px-4 py-3 transition hover:border-accent">
              <div className="font-bold">{h.book} · {h.label}</div>
              <div className="mt-1 font-serif text-lg leading-relaxed text-muted">{mark(h.snippet, q)}</div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
