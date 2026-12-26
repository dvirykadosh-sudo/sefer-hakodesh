import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Display from "@/components/play/Display";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { verseList } from "@/lib/verse-list";
const description = "מסך לבית הכנסת ולבית: שעון, תאריך עברי, פרשה, זמני היום, כניסת השבת והודעות, על רקע ציורים שמתחלפים.";
export const metadata: Metadata = { title: "מסך זמנים והודעות", description, openGraph: { title: "מסך זמנים והודעות", description, images: [ogPage("/display")] } };
export default function DisplayPage() {
  return <main className="mx-auto max-w-6xl px-4 py-8"><Breadcrumbs items={[{ href: "/calendar", label: "לוח שנה וזמנים" }, { label: "מסך זמנים" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מסך זמנים והודעות</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">לבית הכנסת, לסלון או כשומר מסך. הציור והפסוק מתחלפים כל 45 שניות.</p><Display verses={verseList()} /></main>;
}
