import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { Noah } from "@/components/play/KidGames";
import TopHead from "@/components/ui/TopHead";
import { ART } from "@/data/kid-art";
const description = "מוצאים את המידות הנכונות, ומסדרים מי גר בכל קומה.";
export const metadata: Metadata = { title: "בונים את תיבת נח", description, openGraph: { title: "בונים את תיבת נח", description, images: [ogPage("/kids/noah")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="בונים את תיבת נח" d={description} up={{ href: "/kids", label: "לילדים" }} /><Noah art={{ people: ART.people, lion: ART.lion, pot: ART.pot }} /></main>;
}
