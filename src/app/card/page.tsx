import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import VerseCard from "@/components/play/VerseCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { SCENE_LIST } from "@/data/scenes-list";
import { verseList } from "@/lib/verse-list";
const description = "פסוק על ציור, לשיתוף, לסטטוס או לתלייה בבית: שישה עיצובים וארבעה גדלים.";
export const metadata: Metadata = { title: "תמונה עם פסוק", description, openGraph: { title: "תמונה עם פסוק", description, images: [ogPage("/card")] } };
export default async function CardPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const s = (await searchParams).s, ok = SCENE_LIST.some(([, l]) => l.some(([id]) => id === s));
  return <main className="mx-auto max-w-6xl px-4 py-8"><Breadcrumbs items={[{ href: "/gallery", label: "גלריית הציורים" }, { label: "תמונה עם פסוק" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">תמונה עם פסוק</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים ציור ופסוק, מוסיפים שם או ברכה, ושולחים. הכול נוצר במכשיר שלכם ולא נשלח לשום מקום.</p><VerseCard verses={verseList()} start={ok ? s : undefined} /></main>;
}
