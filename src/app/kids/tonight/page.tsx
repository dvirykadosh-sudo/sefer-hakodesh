import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Tonight from "@/components/play/Tonight";
import TopHead from "@/components/ui/TopHead";
import { ART } from "@/data/kid-art";
import { bedtime } from "@/lib/kid-stories";
const description = "סיפור אחר בכל ערב, לאורך שנה שלמה: מן התורה, הנביאים, הכתובים וחז״ל.";
export const metadata: Metadata = { title: "סיפור לפני השינה", description, openGraph: { title: "סיפור לפני השינה", description, images: [ogPage("/kids/tonight")] } };
export default function Page() {
  const l = bedtime();
  return <main className="mx-auto max-w-3xl px-4 py-8"><TopHead t="סיפור לפני השינה" d={description} up={{ href: "/kids", label: "לילדים" }} scene="bedtime" /><Tonight list={l} art={Object.fromEntries([...new Set(l.map((x) => x.art))].map((a) => [a, ART[a]]))} /></main>;
}
