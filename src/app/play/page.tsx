import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { Jigsaw, Maze, OrderGame } from "@/components/play/games";
import Memory from "@/components/play/Memory";
import Ladder from "@/components/play/Ladder";
import { quizData } from "@/lib/quiz-data";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";

const description = "משחקים מהתורה: פאזל מהציורים, מבוך אל ים סוף, ומה קודם למה.";
export const metadata: Metadata = { title: "משחקים לילדים", description, openGraph: { title: "משחקים לילדים", description, images: [ogPage("/play")] } };
export default function PlayPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageScene name="noach" y="55%" />
      <Breadcrumbs items={[{ href: "/kids", label: "סיפורי התורה" }, { label: "משחקים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">משחקים</h1>
      <div className="mt-10 space-y-16"><Jigsaw /><Memory /><Ladder pairs={quizData().facts.map(([q, a, p]) => ({ q: `פרשת ${p}: ${q}`, a }))} /><Maze /><OrderGame /></div>
      <p className="mt-12 flex flex-wrap gap-x-8 text-lg">{[["/who", "מי אני"], ["/decks", "חפיסות קלפים"], ["/choshen", "אבני החושן"], ["/learn", "חידון תנ״ך"], ["/kids", "כל הסיפורים"]].map(([u, t]) => <Link key={u} href={u} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</p>
    </main>
  );
}
