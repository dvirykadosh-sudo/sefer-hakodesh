import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SearchClient from "@/components/SearchClient";
import { BOOKS, CORPORA, type Corpus } from "@/lib/catalog";

type Props = { searchParams: Promise<{ q?: string; corpus?: string; commentary?: string; exact?: string; spell?: string; nikud?: string; book?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return { openGraph: { images: [ogPage("/search")] }, title: q ? `חיפוש: ${q.slice(0, 40)}` : "חיפוש בספרייה", description: "חיפוש מילים וביטויים בתנ״ך, משנה, תלמוד, תוספתא, מדרש, רמב״ם ושולחן ערוך.", robots: { index: !q } };
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <>
      <div className="no-print mx-auto max-w-4xl px-4 pt-6">
        <Breadcrumbs items={[{ label: "חיפוש" }]} />
      </div>
      <SearchClient
      initial={{
        q: (sp.q ?? "").slice(0, 120),
        corpus: CORPORA.includes(sp.corpus as Corpus) ? (sp.corpus as Corpus) : null,
        commentary: sp.commentary === "1",
        exact: sp.exact === "1",
        spell: sp.spell === "1",
        nikud: sp.nikud === "1",
        book: BOOKS.some((b) => b.en === sp.book) ? sp.book : undefined,
      }}
    />
    </>
  );
}
