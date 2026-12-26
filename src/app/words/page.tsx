import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import PupilWords from "@/components/school/PupilWords";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import WORDS from "@/data/pupil-words.json";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";
import { softName } from "@/lib/puzzles";

const description = "מילים קשות מהתורה, הסבר פשוט ופסוק לדוגמה. חיפוש, כרטיסיות ורשימה להדפסה.";
export const metadata: Metadata = { title: "מילון לתלמיד", description, openGraph: { title: "מילון לתלמיד", description, images: [ogPage("/words")] } };

export default function WordsPage() {
  const list = (WORDS as [string, string, string, string, number, number][]).map(([w, x, v, b, c, n]) => ({ w, x, v: softName(v), u: `/study/${b}.${c}.${n}`, r: `${heRefFromUrl(`${b}.${c}`)}, ${toHebrewNumeral(n)}` }));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/learn", label: "לתלמידים" }, { label: "מילון לתלמיד" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מילון לתלמיד</h1>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
      <PupilWords list={list} />
    </main>
  );
}
