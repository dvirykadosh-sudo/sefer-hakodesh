import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import PrintButton from "@/components/school/PrintButton";
import { RAMBAN } from "@/data/musar";
import { musarText } from "@/lib/musar";
import { softName } from "@/lib/puzzles";
const description = "האיגרת ששלח הרמב״ן לבנו, פסקה אחר פסקה, עם הסבר קצר ודבר אחד לעשות.";
export const metadata: Metadata = { title: "איגרת הרמב״ן", description, openGraph: { title: "איגרת הרמב״ן", description, images: [ogPage("/musar")] } };
export default function RambanPage() {
  const text = musarText<string[]>("ramban");
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="איגרת הרמב״ן" d={description} up={{ href: "/musar", label: "מוסר ומחשבה" }} /><div className="mt-8 border-t border-line">{text.map((t, i) => <section key={i} className="grid gap-x-12 gap-y-3 border-b border-line py-7 md:grid-cols-[1.6fr_1fr]"><p className="font-serif text-2xl leading-[1.95]">{softName(t)}</p><div className="border-s-2 border-gold ps-5 text-lg leading-relaxed"><p>{RAMBAN[i][0]}</p>{RAMBAN[i][1] && <p className="mt-2 font-bold">{RAMBAN[i][1]}</p>}</div></section>)}</div>
    <p className="mt-6 text-muted">הנוסח: ויקיטקסט, דרך Sefaria, רישיון CC BY-SA. ההסברים נכתבו באתר. <Link href="/gates" className="underline">עוד שערי לימוד</Link></p><div className="no-print mt-4"><PrintButton label="הדפסה" /></div></main>;
}
