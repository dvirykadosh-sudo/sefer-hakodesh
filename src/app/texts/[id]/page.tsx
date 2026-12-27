import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import BookCover from "@/components/ui/BookCover";
import { LIVE_BOOKS } from "@/data/live-texts";
import type { Corpus } from "@/lib/catalog";

const COVER: Record<string, { en?: string; he: string; corpus: Corpus; group: string }> = {
  sifra: { he: "ספרא", corpus: "MIDRASH", group: "מדרשי הלכה" },
  haggadah: { en: "HAGGADAH", he: "הגדה של פסח", corpus: "MACHSHAVA", group: "סדר ליל פסח" },
  "chafetz-chaim": { en: "CHAFETZCHAIM", he: "חפץ חיים", corpus: "MACHSHAVA", group: "הלכות לשון הרע" },
  "ben-ish-hai": { en: "BENISHHAI", he: "בן איש חי", corpus: "HALAKHA", group: "הלכות ודרשות" },
};

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LIVE_BOOKS.map((b) => ({ id: b.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const book = LIVE_BOOKS.find((x) => x.id === id);
  return { openGraph: { images: [ogPage("/texts")] }, title: book?.he ?? "ספר", description: book?.about };
}

export default async function LiveBookPage({ params }: Props) {
  const { id } = await params;
  const b = LIVE_BOOKS.find((x) => x.id === id);
  if (!b) notFound();
  const gates = [...new Set(b.parts.map((p) => p[2]))];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: b.he }]} />
      <div className="mt-3 flex flex-wrap items-center gap-x-10 gap-y-6 sm:flex-nowrap">
        <BookCover {...COVER[b.id]} size="large" className="!w-32 shrink-0 sm:!w-48" />
        <div>
          <h1 className="text-balance font-serif text-5xl font-bold sm:text-6xl">{b.he}</h1>
          <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">{b.about}</p>
          <Link href={`/texts/${b.id}/1`} className="press mt-5 inline-block rounded-lg bg-accent px-6 py-2.5 font-semibold text-bg">קריאה מההתחלה</Link>
        </div>
      </div>
      <nav aria-label="תוכן העניינים" className="mt-12">
        {gates.map((g) => (
          <section key={g || "_"} className="gap-6 border-t border-line py-5 sm:grid sm:grid-cols-[12rem_1fr]">
            {g ? <h2 className="mb-3 font-serif text-2xl font-bold">{g}</h2> : <span />}
            <ol className="flex flex-wrap gap-2">
              {b.parts.map((p, i) => p[2] === g && (
                <li key={p[0]}><Link href={`/texts/${b.id}/${i + 1}`} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-serif text-lg hover:border-accent hover:text-accent">{p[1]}</Link></li>
              ))}
            </ol>
          </section>
        ))}
      </nav>
    </main>
  );
}
