import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { INTROS } from "@/data/commentator-intros";
import { heRefFromUrl } from "@/lib/refs";

const description = "חמישים מפרשים, ולכל אחד: מה דרכו, מה לחפש כשקוראים אותו, ומאיפה להתחיל.";
export const metadata: Metadata = { title: "מבוא לחמישים מפרשים", description, openGraph: { title: "מבוא לחמישים מפרשים", description, images: [ogPage("/commentators/intro")] } };
export const dynamic = "force-static";
export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="מבוא למפרשים" d={description} scene="library-shelf" up={{ href: "/commentators", label: "המפרשים" }} />
      <FilterList label="חיפוש מפרש" unit="מפרשים" className="mt-4 border-t border-line" items={INTROS.map(([en, he, way, look, start]) => ({ k: en, s: `${he} ${he.replace(/[״׳]/g, "")} ${way}`, el: (
        <article className="border-b border-line py-6"><h2 className="font-serif text-3xl font-bold">{he}</h2><p className="mt-1 max-w-2xl text-lg leading-relaxed">{way}</p><p className="mt-1 max-w-2xl text-lg leading-relaxed"><b className="font-semibold">מה לחפש:</b> {look}</p>
          <Link href={`/study/${start}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">להתחיל ב{heRefFromUrl(start)}</Link></article>) }))} />
    </main>
  );
}
