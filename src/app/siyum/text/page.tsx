import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { slugOf, TRACTATES } from "@/lib/mishnah-local";
const description = "בוחרים מסכת, ומקבלים את ההדרן עם שמה, את הקדיש לפי הנוסח, ודף להדפסה.";
export const metadata: Metadata = { title: "נוסח סיום מסכת", description, openGraph: { title: "נוסח סיום מסכת", description, images: [ogPage("/siyum/text")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="נוסח סיום מסכת" d={description} scene="light-book" up={{ href: "/siyum", label: "תעודת סיום" }} /><FilterList label="חיפוש מסכת" unit="מסכתות" className="mt-6 grid gap-x-8 sm:grid-cols-3" items={TRACTATES.map((b) => { const he = b.he.replace(/^משנה /, ""); return { k: b.en, s: he, el: <Link href={`/siyum/text/${slugOf(b).replace(/^(Mishnah|Pirkei)_/, "")}`} className="flex min-h-14 items-center border-b border-line font-serif text-2xl hover:text-accent">{he}</Link> }; })} /></main>;
}
