import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getIndex } from "@/lib/sifrei";
import { bookMeta, getMefarshim, unitTitle } from "@/lib/sifrei-enrich";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei/mefarshim")] }, title: "מפתח המפרשים", description: "באילו פרקים בספרי הקודש מובא כל מפרש ומדרש." };
type Props = { searchParams: Promise<{ name?: string }> };

const order = (b: { parashot?: { id: string }[] }, u: string) => (b.parashot ? b.parashot.findIndex((p) => p.id === u) : Number(u));

export default async function MefarshimPage({ searchParams }: Props) {
  const all = getMefarshim();
  const names = Object.keys(all).sort((a, b) => all[b].length - all[a].length);
  const asked = (await searchParams).name;
  const name = asked && all[asked] ? asked : names[0];
  const list = all[name] ?? [];
  const books = (getIndex()?.sections ?? []).flatMap((s) => s.books).filter((b) => list.some((x) => x[0] === b.code));
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "מפתח המפרשים" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">מפתח המפרשים</h1>
      <p className="mt-2 text-muted">בחרו מפרש כדי לראות באילו פרקים ופרשות הוא מובא.</p>
      <div className="mt-8 grid gap-10 md:grid-cols-[14rem_1fr]">
        <nav aria-label="מפרשים">
          <ul className="flex flex-wrap gap-x-5 md:block">
            {names.map((n) => (
              <li key={n}><Link href={`/sifrei/mefarshim?name=${encodeURIComponent(n)}`} aria-current={n === name ? "page" : undefined} className="flex min-h-10 items-center justify-between gap-3 aria-[current]:font-bold aria-[current]:text-accent hover:text-accent"><span>{n}</span><span className="text-sm font-normal text-muted">{all[n].length}</span></Link></li>
            ))}
          </ul>
        </nav>
        <section aria-labelledby="mf-h">
          <h2 id="mf-h" className="font-serif text-4xl font-bold">{name}</h2>
          <p className="mt-1 text-muted">מובא ב-{list.length} פרקים ופרשות</p>
          {books.map((b) => (
            <div key={b.code} className="mt-8">
              <h3 className="font-serif text-xl font-bold">{bookMeta(b.code)?.he}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {list.filter((x) => x[0] === b.code).sort((x, y) => order(b, x[1]) - order(b, y[1])).map(([c, u, n]) => (
                  <li key={u}><Link href={`/sifrei/${c}/${u}`} prefetch={false} title={`${n} אזכורים`} className="press inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-3 hover:border-accent">{unitTitle(c, u).replace(/^פרק |^פרשת /, "")}<span className="sr-only">, {n} אזכורים</span></Link></li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
