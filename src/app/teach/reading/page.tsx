import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { SchoolHead } from "@/components/teach/Handmade";
import TopHead from "@/components/ui/TopHead";
import { KID } from "@/lib/alon";
import { bareWord, rng, shuffle, softName } from "@/lib/puzzles";
const description = "דפי קריאה בשש רמות, מתוך פסוקי התורה, עם מדידה ומקום לסימון.";
export const metadata: Metadata = { title: "תרגילי קריאה וניקוד", description, openGraph: { title: "תרגילי קריאה וניקוד", description, images: [ogPage("/teach/reading")] } };
const L: [string, string, (w: string, b: string) => boolean][] = [
  ["רמה א", "מילים של שתי אותיות", (_, b) => b.length === 2], ["רמה ב", "קמץ ופתח בלבד", (w, b) => b.length >= 3 && b.length <= 4 && !/[\u05b1-\u05b6\u05b9-\u05bb]/.test(w)], ["רמה ג", "שלוש אותיות, כל התנועות", (_, b) => b.length === 3], ["רמה ד", "מילים עם דגש", (w, b) => b.length >= 4 && b.length <= 5 && /[א-ת][\u05b0-\u05bb]*\u05bc/.test(w)], ["רמה ה", "מילים ארוכות", (_, b) => b.length >= 6], ["רמה ו", "פסוקים שלמים", () => false]];
export default async function Page({ searchParams }: { searchParams: Promise<{ l?: string; n?: string }> }) {
  const sp = await searchParams, l = Math.min(5, Math.max(0, Number.parseInt(sp.l ?? "0", 10) || 0)), n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0)), r = rng(`read${l}.${n}`), V = Object.values(KID).map((k) => softName(String(k.v[3])).replace(/[\u0591-\u05af\u05bd\u05c0]/g, ""));
  const W = [...new Set(V.flatMap((v) => v.split(/[\s־]+/)).map((w) => w.replace(/[׃׀,.:]/g, "")))].filter((w) => { const b = bareWord(w); return b.length > 1 && !w.includes("׳") && L[l][2](w, b); }), words = shuffle(W, r).slice(0, 24), vs = shuffle(V, r).slice(0, 5);
  return <main className="mx-auto max-w-4xl px-4 py-8" id="teach"><div className="no-print"><TopHead t="תרגילי קריאה וניקוד" d={description} up={{ href: "/teach", label: "למורים" }} /><nav aria-label="רמה" className="mt-6 flex flex-wrap gap-x-6">{L.map(([t, x], i) => <Link key={t} href={`?l=${i}`} scroll={false} aria-current={i === l ? "page" : undefined} className={`inline-flex min-h-11 items-center text-lg ${i === l ? "font-bold underline decoration-gold decoration-2 underline-offset-8" : "text-muted"}`}>{t}: {x}</Link>)}</nav><div className="mt-4 flex flex-wrap gap-3"><Link href={`?l=${l}&n=${n + 1}`} scroll={false} className="btn btn-2">דף אחר</Link><PrintButton label="הדפסה" /></div></div>
    <article className="mt-8" data-reading={l}><SchoolHead /><h2 className="font-serif text-3xl font-bold">{L[l][0]}: {L[l][1]}</h2>{l < 5 ? <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">{words.map((w) => <li key={w} className="rounded-lg border border-line py-4 text-center font-serif text-4xl">{w}</li>)}</ul> : <ol className="mt-5 space-y-6">{vs.map((v) => <li key={v} className="font-serif text-3xl leading-loose">{v}</li>)}</ol>}<table className="mt-8 w-full text-lg"><thead><tr>{["תאריך", "זמן", "טעויות", "חתימה"].map((x) => <th key={x} className="border border-line py-2">{x}</th>)}</tr></thead><tbody>{[1, 2, 3].map((i) => <tr key={i}>{[1, 2, 3, 4].map((j) => <td key={j} className="h-11 border border-line" />)}</tr>)}</tbody></table></article></main>;
}
