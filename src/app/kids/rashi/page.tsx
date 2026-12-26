import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { FIRST_RASHI } from "@/data/family";
import { localComment } from "@/lib/comment-store";
import { softName } from "@/lib/puzzles";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";
import { passage } from "@/lib/tanakh-sets";
import { stripHtml } from "@/lib/text-utils";
const description = "שלושים פירושי רש״י להתחלה: הפסוק, לשון רש״י, והסבר קצר.";
export const metadata: Metadata = { title: "רש״י ראשון שלי", description, openGraph: { title: "רש״י ראשון שלי", description, images: [ogPage("/kids/rashi")] } };
const bones = (s: string) => s.replace(/[\u0591-\u05c7]/g, "").replace(/[^א-ת ]/g, " ").split(/\s+/).filter(Boolean).map((w) => w.replace(/(?!^)[וי]/g, ""));
/** הדיבור של רש״י על המילה הנבחרת, חתוך מן המקור */
function rashi(b: string, c: number, v: number, w: string): string | null {
  const l = ([localComment(`Rashi on ${b} ${c}:${v}`)].flat(2) as unknown[]).filter((x): x is string => typeof x === "string" && !!x), k = bones(w), score = (s: string) => { const h = bones(stripHtml(s)).slice(0, k.length + 1); return k.filter((x) => h.includes(x)).length; };
  const best = [...l].sort((x, y) => score(y) - score(x))[0];
  return best ? softName(stripHtml(best)).trim() : null;
}
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="רש״י ראשון שלי" d={description} up={{ href: "/kids", label: "לילדים" }} /><p className="mt-6 max-w-2xl text-lg">רש״י שואל לרוב אחת משתי שאלות: מה פירוש המילה, או למה היא נכתבה. לפני שקוראים אותו, נסו לשאול בעצמכם.</p><ol className="mt-6">{FIRST_RASHI.map(([b, c, v, w, x], i) => { const u = `${b}.${c}.${v}`, r = rashi(b, c, v, w), p = passage(b, c, v, v); return <li key={u} className="break-inside-avoid border-t border-line py-7"><h2 className="font-serif text-3xl font-bold"><span className="text-gold">{i + 1}. </span>{w}</h2><p className="text-muted">{heRefFromUrl(`${b}.${c}`)}, {toHebrewNumeral(v)}</p>{p && <blockquote className="text-source mt-3 text-2xl">{softName(p.verses[0].t.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05af\u05bd\u05c0]/g, ""))}</blockquote>}{r && <p className="mt-3 border-s-2 border-gold ps-4 text-xl leading-relaxed"><b>רש״י: </b>{r}</p>}<p className="mt-3 text-xl">{x}</p><div className="mt-2 flex flex-wrap items-center gap-6"><CheckOne id={`rashi-${u}`} label="למדתי" /><Link href={`/study/${u}`} className="text-accent underline underline-offset-4">במסך הלימוד</Link></div></li>; })}</ol></main>;
}
