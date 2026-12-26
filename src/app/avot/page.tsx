import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { AVOT } from "@/data/avot";
import { countOf } from "@/lib/count";
import { hebNumeral } from "@/lib/story-labels";
const description = "כל 108 המשניות, ולצד כל אחת ביאור קצר ומעשה אחד לעשות היום.";
export const metadata: Metadata = { title: "פרקי אבות עם מעשה לכל משנה", description, openGraph: { title: "פרקי אבות עם מעשה לכל משנה", description, images: [ogPage("/avot")] } };
const NOTE = ["מי קיבל ממי, ומה אמר כל אחד", "הלל, רבן יוחנן ותלמידיו", "מאין באת ולאן אתה הולך", "איזהו חכם, גיבור ועשיר", "המספרים: עשרה, שבעה וארבעה", "קניין תורה"];
export default function AvotPage() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="פרקי אבות" d={description} scene="study-room" />
    <ol className="mt-10 border-t border-line">{AVOT.map((c, i) => <li key={i} className="border-b border-line"><Link href={`/avot/${i + 1}`} className="grid items-baseline gap-x-6 gap-y-1 py-6 hover:text-accent sm:grid-cols-[9rem_1fr_auto]"><b className="font-serif text-3xl">פרק {hebNumeral(i + 1)}</b><span className="text-xl">{NOTE[i]}</span><span className="text-muted">{countOf(c.length, "משניות")}</span></Link></li>)}</ol>
    <p className="mt-6 max-w-2xl text-lg text-muted">רבים נוהגים ללמוד פרק בכל שבת בין פסח לשבועות, ויש שממשיכים כל הקיץ. הביאורים והמעשים נכתבו באתר, והם פתיחה ללימוד עם המפרשים.</p></main>;
}
