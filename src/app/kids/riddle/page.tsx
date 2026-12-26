import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { Riddle } from "@/components/play/KidGames";
import TopHead from "@/components/ui/TopHead";
import { ART } from "@/data/kid-art";
import { RIDDLES } from "@/data/kid-riddles";
const description = "חידה אחת ביום על דברים מן התורה והחגים, עם רמז ועם רמז מצויר.";
export const metadata: Metadata = { title: "חידת היום", description, openGraph: { title: "חידת היום", description, images: [ogPage("/kids/riddle")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="חידת היום" d={description} up={{ href: "/kids", label: "לילדים" }} /><Riddle list={RIDDLES.map(([art, q, h, a]) => ({ q, h, a, art: ART[art] }))} /></main>;
}
