import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import VerseTools from "@/components/tools/VerseTools";

const description = "מוצאים פסוק מתוך זיכרון חלקי, לפי ראשי תיבות, שם או גימטריה, בודקים ציטוט ורואים איפה מילה מופיעה בכל התנ״ך.";
export const metadata: Metadata = { title: "כלי פסוקים", description, openGraph: { title: "כלי פסוקים", description, images: [ogPage("/pesukim")] } };
type Props = { searchParams: Promise<{ m?: string; q?: string }> };
export default async function PesukimPage({ searchParams }: Props) {
  const { m, q } = await searchParams;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/tools", label: "כלי לשון" }, { label: "כלי פסוקים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">כלי פסוקים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">החיפוש עובר על כל עשרים וארבעת הספרים, ששמורים כאן באתר.</p>
      <VerseTools mode={m} text={(q ?? "").slice(0, 300)} />
      <p className="mt-12 text-sm text-muted">הנוסח: מקרא על פי המסורה, ויקיטקסט, ברישיון CC BY-SA, מתוך Sefaria.</p>
    </main>
  );
}
