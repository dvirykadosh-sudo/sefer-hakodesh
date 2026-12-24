import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { LIVE_BOOKS } from "@/data/live-texts";

type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => LIVE_BOOKS.map((b) => ({ id: b.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const book = LIVE_BOOKS.find((x) => x.id === id);
  return { title: book?.he ?? "ספר", description: book?.about };
}

export default async function LiveBookPage({ params }: Props) {
  const { id } = await params;
  const b = LIVE_BOOKS.find((x) => x.id === id);
  if (!b) notFound();
  const gates = [...new Set(b.parts.map((p) => p[2]))];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: b.he }]} />
      <h1 className="mt-2 font-serif text-4xl font-bold">{b.he}</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">{b.about}</p>
      <Link href={`/texts/${b.id}/1`} className="press mt-5 inline-block rounded-lg bg-accent px-6 py-2.5 font-semibold text-bg">קריאה מההתחלה</Link>
      <nav aria-label="תוכן העניינים" className="mt-8 space-y-6">
        {gates.map((g) => (
          <section key={g || "_"}>
            {g && <h2 className="mb-2 font-serif text-xl font-bold">{g}</h2>}
            <ol className="flex flex-wrap gap-2">
              {b.parts.map((p, i) => p[2] === g && (
                <li key={p[0]}><Link href={`/texts/${b.id}/${i + 1}`} className="inline-flex min-h-9 items-center rounded-lg border border-line px-3 font-serif hover:border-accent hover:text-accent">{p[1]}</Link></li>
              ))}
            </ol>
          </section>
        ))}
      </nav>
    </main>
  );
}
