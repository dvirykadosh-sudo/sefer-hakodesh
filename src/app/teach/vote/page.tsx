import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { VoteHost } from "@/components/teach/Live";
import TopHead from "@/components/ui/TopHead";
import { distractors, isChoice, rng, shuffle } from "@/lib/puzzles";
import { quizData } from "@/lib/quiz-data";
const description = "שאלה על המסך, תשובות מהטלפונים, ותוצאות ברגע אחד. בלי הרשמה ובלי שמות.";
export const metadata: Metadata = { title: "הצבעת כיתה", description, openGraph: { title: "הצבעת כיתה", description, images: [ogPage("/teach/vote")] } };
export default function Page() {
  const { facts } = quizData(), r = rng("vote"), bank = shuffle(facts.filter((f) => isChoice(f[0], f[1])), r).slice(0, 60).map((f) => { const o = shuffle([f[1], ...shuffle(distractors(f[0], f[1], facts).filter((x) => x !== f[1]), r).slice(0, 3)], r); return { q: f[0], o, a: o.indexOf(f[1]) }; }).filter((x) => x.o.length > 2);
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="הצבעת כיתה" d={description} up={{ href: "/teach", label: "למורים" }} /><VoteHost bank={bank} /></main>;
}
