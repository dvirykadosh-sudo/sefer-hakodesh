import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import FindPlan from "@/components/tools/FindPlan";
import TopHead from "@/components/ui/TopHead";

const description = "שלוש שאלות קצרות, והצעה שמתאימה לזמן שיש לכם.";
export const metadata: Metadata = { title: "מה ללמוד עכשיו", description, openGraph: { title: "מה ללמוד עכשיו", description, images: [ogPage("/find")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מה ללמוד עכשיו" d={description} scene="desk" /><FindPlan /></main>;
}
