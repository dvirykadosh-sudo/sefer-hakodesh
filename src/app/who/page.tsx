import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import WhoAmI from "@/components/play/WhoAmI";
import TopHead from "@/components/ui/TopHead";
import { WHO } from "@/data/who";
import { cardVerse } from "@/lib/tanakh-sets";

const description = "שלושה רמזים, מהקשה לקל. כמה רמזים תצטרכו?";
export const metadata: Metadata = { title: "מי אני", description, openGraph: { title: "מי אני", description, images: [ogPage("/who")] } };
export default function WhoPage() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מי אני" d={description} up={{ href: "/play", label: "משחקים" }} /><WhoAmI list={WHO.flatMap((w) => { const p = cardVerse(w.v); return p ? [{ n: w.n, c: w.c, ref: p.ref, he: p.he, x: p.verses[0].t }] : []; })} /></main>;
}
