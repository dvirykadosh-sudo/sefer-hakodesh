import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { ROOTS, rootHits } from "@/lib/roots";

const description = "משפחות מילים בתנ״ך: שורש אחד, כל הצורות שיצאו ממנו וכל הפסוקים שבהם הוא מופיע.";
export const metadata: Metadata = { title: "מילון שורשים", description, openGraph: { title: "מילון שורשים", description, images: [ogPage("/roots")] } };
export const dynamic = "force-static";
export default function RootsPage() {
  const l = ROOTS.map((r) => ({ ...r, h: rootHits(r.r)! }));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מילון שורשים" d={description} scene="scroll-window" />
      <p className="mt-6"><Link href="/roots/verbs" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">מאה פעלים נפוצים, עבר ועתיד</Link></p>
      <FilterList label="שורש או משמעות" unit="שורשים" className="mt-4 grid gap-x-10 border-t border-line sm:grid-cols-2" items={l.map((x) => ({ k: x.r, s: `${x.r} ${x.m}`, el: (
        <Link href={`/roots/${x.r}`} className="flex min-h-20 items-baseline gap-4 border-b border-line py-4 hover:text-accent">
          <span className="w-24 shrink-0 font-serif text-3xl font-bold">{[...x.r].join("־")}</span><span className="min-w-0"><span className="block text-lg">{x.m}</span><span className="block truncate font-serif text-xl text-muted">{x.h.forms.slice(0, 4).map(([f]) => f).join(", ")}</span></span>
        </Link>) }))} />
      <p className="mt-10 max-w-2xl leading-relaxed text-muted">יש כאן {ROOTS.length} שורשים שאותיותיהם נשמרות ברוב הצורות. שורשים שאותיות נופלות מהם, כמו נ־ת־ן וה־ל־ך, אינם ברשימה, כי אי אפשר לאתר אותם במדויק בדרך הזאת.</p>
    </main>
  );
}
