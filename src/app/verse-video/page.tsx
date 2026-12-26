import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import VerseVideo from "@/components/tools/VerseVideo";
import TopHead from "@/components/ui/TopHead";
import { softName } from "@/lib/puzzles";
import { parseHebrewRef } from "@/lib/refs";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";

const description = "פסוק שעולה מילה אחר מילה על ציור, כסרטון קצר לסטטוס או לקבוצה.";
export const metadata: Metadata = { title: "סרטון פסוק", description, openGraph: { title: "סרטון פסוק", description, images: [ogPage("/verse-video")] } };
const EX = ["תהילים כז יד", "ישעיהו מ לא", "תהילים קכא א", "במדבר ו כד", "משלי ג ו"];
export default async function VerseVideoPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q, q = typeof raw === "string" ? raw.trim().slice(0, 80) : "", r = parseHebrewRef(q || EX[0]), [, c, v] = (r?.urlRef ?? "").split(".").map(Number), h = r?.book.corpus === "TANAKH" ? localBook(r.book.en)?.[c - 1]?.[v - 1] : undefined;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="סרטון פסוק" d={description} scene="kotel" />
      <form className="mt-8 flex flex-wrap items-end gap-3"><label className="min-w-0 grow text-lg">הפסוק<input key={q} name="q" defaultValue={q || EX[0]} className="mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg" /></label><button className="btn btn-1">הצגה</button></form>
      <p className="mt-3 flex flex-wrap gap-2">{EX.map((e) => <a key={e} href={`/verse-video?q=${encodeURIComponent(e)}`} className="btn btn-3">{e}</a>)}</p>
      {h ? <VerseVideo verse={softName(plainText(h)).replace(/׃$/, "")} he={verseRef(`${r!.book.en.replace(/ /g, "_")}.${c}.${v}`)} /> : <p role="alert" className="mt-8 text-xl">לא מצאנו את הפסוק. כותבים ספר, פרק ופסוק, למשל: תהילים כז יד.</p>}
    </main>
  );
}
