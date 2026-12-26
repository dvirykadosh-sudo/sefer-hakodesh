import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Race from "@/components/teach/Race";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { drawMap, getMap, spot } from "@/lib/maps";
import { quizData } from "@/lib/quiz-data";
const description = "משחק קבוצות על מפת ארץ ישראל: כל תשובה נכונה מקדמת לעיר הבאה, מבאר שבע ועד דן.";
export const metadata: Metadata = { title: "המסע אל דן", description, openGraph: { title: "המסע אל דן", description, images: [ogPage("/teach/race")] } };
const ROAD: [string, number, number][] = [["באר שבע", 34.8, 31.25], ["חברון", 35.1, 31.53], ["בית לחם", 35.2, 31.7], ["ירושלים", 35.23, 31.8], ["בית אל", 35.22, 31.94], ["שילה", 35.29, 32.06], ["שכם", 35.28, 32.21], ["יזרעאל", 35.33, 32.56], ["הר תבור", 35.39, 32.69], ["טבריה", 35.53, 32.79], ["חצור", 35.57, 33.02], ["דן", 35.65, 33.25]];
export default function Page() {
  const d = drawMap(getMap("tribes")!), { pool, facts } = quizData();
  return <main className="mx-auto max-w-7xl px-4 py-8"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "המסע אל דן" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">המסע אל דן</h1><p className="mt-4 max-w-2xl text-lg text-muted">{description}</p><Race pool={pool} facts={facts} map={{ w: d.w, h: d.h, sea: d.sea, rivers: d.rivers }} stops={ROAD.map(([n, x, y]) => { const [a, b] = spot("i", [x, y], -99)!; return { n, x: a, y: b }; })} /></main>;
}
