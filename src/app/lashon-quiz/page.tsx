import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import LashonQuiz from "@/components/play/LashonQuiz";
import TopHead from "@/components/ui/TopHead";
import SAYINGS from "@/data/sayings.json";

/** ביטוי שההסבר שלו מגלה אותו לא מתאים לחידון */
const FAIR = SAYINGS.filter((s) => !/["״]/.test(s.m) && !s.p.replace(/[\u0591-\u05c7]/g, "").split(/[^א-ת]+/).some((w) => w.length > 2 && s.m.includes(w)));
const description = "חמישה ביטויים מהתנ״ך בכל יום. מה פירושם?";
export const metadata: Metadata = { title: "חידון לשון יומי", description, openGraph: { title: "חידון לשון יומי", description, images: [ogPage("/lashon-quiz")] } };
export default function LashonQuizPage() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="חידון לשון יומי" d={description} up={{ href: "/sayings", label: "ביטויים מהתנ״ך" }} /><LashonQuiz list={FAIR.map(({ p, r, m }) => ({ p, r, m }))} /></main>;
}
