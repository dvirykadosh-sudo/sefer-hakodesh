import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import FlashMaker from "@/components/tools/FlashMaker";
import TopHead from "@/components/ui/TopHead";

const description = "מדביקים טקסט או רשימת מילים, ומקבלים כרטיסיות לתרגול ולהדפסה.";
export const metadata: Metadata = { title: "כרטיסיות מכל טקסט", description, openGraph: { title: "כרטיסיות מכל טקסט", description, images: [ogPage("/flashcards")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="כרטיסיות מכל טקסט" d={description} /><FlashMaker /></main>;
}
