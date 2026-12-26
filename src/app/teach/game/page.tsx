import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Chidon from "@/components/school/Chidon";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { quizData } from "@/lib/quiz-data";

const description = "משחק תנ״ך לכיתה: שתי קבוצות, עשר שאלות, על מסך אחד.";
export const metadata: Metadata = { title: "משחק קבוצות לכיתה", description, openGraph: { title: "משחק קבוצות לכיתה", description, images: [ogPage("/teach/game")] } };

export default function GamePage() {
  const { pool, facts } = quizData();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "משחק קבוצות" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">משחק קבוצות</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">מחלקים את הכיתה לשתיים. בכל פעם עונה קבוצה אחרת, ולכל קבוצה חמש שאלות.</p>
      <div className="mt-10"><Chidon pool={pool} facts={facts} teams /></div>
    </main>
  );
}
