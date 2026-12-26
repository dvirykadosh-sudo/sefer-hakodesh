import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import FilterList from "@/components/words/FilterList";
import TopHead from "@/components/ui/TopHead";
import { ART } from "@/data/kid-art";
import { CHAZAL } from "@/lib/kid-stories";
const description = "יותר ממאה סיפורים קצרים מן הגמרא והמדרש, במילים פשוטות, עם שאלה לשולחן.";
export const metadata: Metadata = { title: "סיפורי חז״ל לילדים", description, openGraph: { title: "סיפורי חז״ל לילדים", description, images: [ogPage("/kids/chazal")] } };
export default function Page() {
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="סיפורי חז״ל לילדים" d={description} up={{ href: "/kids", label: "לילדים" }} scene="bedtime" />
    <FilterList label="חיפוש סיפור" unit="סיפורים" className="mt-4 grid gap-x-12 md:grid-cols-2" items={CHAZAL.map((s, i) => ({ k: String(i), s: `${s.t} ${s.x}`, el: <Link href={`/kids/chazal/${i + 1}`} className="group flex items-center gap-4 border-b border-line py-4"><svg viewBox="0 0 100 100" className="k-art !h-16 !w-16 shrink-0" aria-hidden dangerouslySetInnerHTML={{ __html: ART[s.art] }} /><span><b className="block font-serif text-2xl group-hover:text-accent">{s.t}</b><span className="text-muted">{s.ref}</span></span></Link> }))} />
  </main>;
}
