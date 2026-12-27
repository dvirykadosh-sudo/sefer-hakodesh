import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import MyWords from "@/components/words/MyWords";
const description = "כל מילה ששאלתם עליה בזמן הלימוד, עם הפירוש, ותרגול קצר.";
export const metadata: Metadata = { title: "המילון שלי", description, openGraph: { title: "המילון שלי", description, images: [ogPage("/words/mine")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="המילון שלי" d={description} scene="desk" up={{ href: "/words", label: "מילים" }} /><MyWords /><p className="mt-8 max-w-2xl text-muted">המילים נשמרות במכשיר הזה בלבד. <Link href="/dictionary" className={LINK}>למילון המלא</Link></p></main>;
}
