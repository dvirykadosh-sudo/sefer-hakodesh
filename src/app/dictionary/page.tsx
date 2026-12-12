import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DictionaryClient from "@/components/tools/DictionaryClient";
import GlossaryQuiz from "@/components/tools/GlossaryQuiz";

type Props = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `מילון: ${q.slice(0, 30)}` : "מילון — ראשי תיבות, מונחים וארמית",
    description: "מילון ראשי תיבות, מונחי לימוד ומילים ארמיות נפוצות בגמרא, ומילוני Sefaria (ג׳סטרו, קליין). כרטיסיות לחזרה ומילת היום.",
    robots: { index: !q },
  };
}

export default async function DictionaryPage({ searchParams }: Props) {
  const { q } = await searchParams;
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: "מילון" }]} />
      <h1 className="orn-h animate-fade-up font-serif text-4xl font-bold">📖 מילון</h1>
      <p className="mt-1 text-muted">ראשי תיבות, מונחי לימוד וארמית של הגמרא — ומילוני Sefaria לכל מילה.</p>
      <DictionaryClient initialQ={(q ?? "").slice(0, 40)} />
      <GlossaryQuiz />
    </main>
  );
}
