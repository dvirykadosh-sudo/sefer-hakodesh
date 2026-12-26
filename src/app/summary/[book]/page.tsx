import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TopHead from "@/components/ui/TopHead";
import { BOOK_SCENE } from "@/components/ui/PageScene";
import { bookBriefs } from "@/lib/briefs";
import { countOf } from "@/lib/count";
import { safeDecode, toHebrewNumeral } from "@/lib/refs";
import { TANAKH } from "@/lib/tanakh-local";

type P = { params: Promise<{ book: string }> };
const find = (s: string) => TANAKH.find((b) => b.en.replace(/ /g, "_") === safeDecode(s));
export async function generateMetadata({ params }: P): Promise<Metadata> { const b = find((await params).book); return b ? { openGraph: { images: [ogPage("/summary")] }, title: `${b.he}, תקציר לכל פרק`, description: `מה קורה בכל פרק ב${b.he}, בשניים או שלושה משפטים.` } : { title: "ספר לא נמצא" }; }
export default async function SummaryPage({ params }: P) {
  const b = find((await params).book), l = b ? bookBriefs(b.en) : []; if (!b || !l.length) notFound();
  const u = b.en.replace(/ /g, "_"), i = TANAKH.indexOf(b), next = TANAKH[i + 1];
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <TopHead t={b.he} d={`תקציר לכל אחד מ${countOf(l.length, "פרקים")}, לפי הכתוב בפרק עצמו.`} scene={BOOK_SCENE[b.en] ?? "library"} up={{ href: `/book/${u}`, label: b.he }} />
      <ol className="mt-8 divide-y divide-line" data-summary={l.filter(Boolean).length}>{l.map((x, k) => x && <li key={k} id={`c${k + 1}`} className="scroll-mt-20 py-6"><h2 className="font-serif text-2xl font-bold"><Link href={`/study/${u}.${k + 1}`} className="inline-flex min-h-11 items-center hover:text-accent">פרק {toHebrewNumeral(k + 1)}</Link></h2><p className="mt-1 text-xl leading-loose">{x.s}</p></li>)}</ol>
      {next && <p className="mt-8"><Link href={`/summary/${next.en.replace(/ /g, "_")}`} className="inline-flex min-h-12 items-center text-lg text-accent underline underline-offset-4">לספר הבא: {next.he}</Link></p>}
    </main>
  );
}
