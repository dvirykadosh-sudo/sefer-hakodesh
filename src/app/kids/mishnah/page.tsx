import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { FIRST_MISHNAYOT } from "@/data/family";
import { mishnahHe, mishnahText, tractate } from "@/lib/mishnah-local";
import { plainText } from "@/lib/tanakh-local";
const description = "שלושים משניות להתחלה, עם הסבר במשפט אחד ושאלה. מתאים לכיתה ד׳.";
export const metadata: Metadata = { title: "משנה ראשונה שלי", description, openGraph: { title: "משנה ראשונה שלי", description, images: [ogPage("/kids/mishnah")] } };
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="משנה ראשונה שלי" d={description} up={{ href: "/kids", label: "לילדים" }} /><ol className="mt-8">{FIRST_MISHNAYOT.map(([b, c, m, x, q], i) => { const T = tractate(b)!, t = mishnahText(T)[c - 1][m - 1]; return <li key={b + c + m} className="break-inside-avoid border-t border-line py-7"><h2 className="font-serif text-3xl font-bold"><span className="text-gold">{i + 1}. </span>{mishnahHe({ b: T, c, m, t })}</h2><p className="mt-2 text-xl">{x}</p><blockquote className="text-source mt-3 text-2xl">{plainText(t)}</blockquote><p className="mt-3 text-xl font-bold">{q}</p><div className="mt-2 flex flex-wrap items-center gap-6"><CheckOne id={`mish-${b}-${c}-${m}`} label="למדתי" /><Link href={`/study/${b}.${c}.${m}`} className="text-accent underline underline-offset-4">עם המפרשים</Link></div></li>; })}</ol></main>;
}
