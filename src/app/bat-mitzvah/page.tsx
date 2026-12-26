import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { WOMEN } from "@/data/tanakh-women";
import { softName } from "@/lib/puzzles";
import { heRefFromUrl } from "@/lib/refs";
import { passage } from "@/lib/tanakh-sets";
const description = "עשרים וארבע נשים מן התנ״ך: הפסוקים, מה כל אחת עשתה, ושאלה אישית.";
export const metadata: Metadata = { title: "בת מצווה: נשות התנ״ך", description, openGraph: { title: "בת מצווה: נשות התנ״ך", description, images: [ogPage("/bat-mitzvah")] } };
const clean = (s: string) => softName(s.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05af\u05bd\u05c0]/g, "")).replace(/\s+/g, " ");
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="בת מצווה: נשות התנ״ך" d={description} up={{ href: "/bar-mitzvah", label: "בר ובת מצווה" }} /><p className="mt-6 max-w-2xl text-lg">אפשר ללמוד אישה אחת בכל שבועיים, לאורך שנה. בסוף בוחרים אחת, ובונים עליה את הדרשה.</p><div className="mt-4"><PrintButton label="הדפסת החוברת" /></div><ol className="mt-6">{WOMEN.map(([t, b, c, v, z, x, y, q], i) => { const u = `${b.replace(/ /g, "_")}.${c}`, p = passage(b, c, v, z)!; return <li key={t} className="break-inside-avoid border-t border-line py-7"><h2 className="font-serif text-4xl font-bold">{t}</h2><p className="mt-2 text-xl">{x}</p><blockquote className="text-source mt-3 text-2xl">{p.verses.map((r) => clean(r.t)).join(" ")}</blockquote><p className="text-muted"><Link href={`/study/${u}.${v}`} className="underline underline-offset-4">{heRefFromUrl(u)}</Link></p><p className="mt-3 text-xl"><b>מה לומדים: </b>{y}</p><p className="mt-1 text-xl"><b>שאלה אישית: </b>{q}</p><CheckOne id={`bat-${i + 1}`} label="למדתי" /></li>; })}</ol></main>;
}
