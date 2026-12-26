import type { Metadata } from "next";
import Wallpaper from "@/components/desk/Wallpaper";
import TopHead from "@/components/ui/TopHead";
import { PARASHA_SCENE } from "@/components/ui/PageScene";
import { parashot } from "@/lib/alon";
import { todayIso } from "@/lib/halacha-days";
import { isoOf, parashaOf, plus, utc } from "@/lib/hebrew-year";
import { ogPage } from "@/lib/og";

export const dynamic = "force-dynamic";
const description = "רקע למחשב או לטלפון עם הציור של פרשת השבוע, הפסוק והתאריך. רקע חדש לכל שבוע.";
export const metadata: Metadata = { title: "רקע לפרשת השבוע", description, openGraph: { title: "רקע לפרשת השבוע", description, images: [ogPage("/wallpaper")] } };
export default function WallpaperPage() {
  const all = parashot().map((p) => ({ id: p.id, he: p.he, img: PARASHA_SCENE[p.id] ?? "" })).filter((p) => p.img), t = utc(todayIso()); let s = plus(t, (6 - t.getUTCDay() + 7) % 7), n = parashaOf(s);
  for (let i = 0; !n.length && i < 6; i++) { s = plus(s, 7); n = parashaOf(s); }
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="רקע לפרשת השבוע" d="ציור הפרשה, על כל המסך. בוחרים גודל, מורידים, ומגדירים כרקע." up={{ href: "/gallery", label: "גלריית הציורים" }} /><Wallpaper list={all} now={parashot()[n[0] - 1]?.id ?? all[0].id} week={isoOf(s)} /></main>;
}
