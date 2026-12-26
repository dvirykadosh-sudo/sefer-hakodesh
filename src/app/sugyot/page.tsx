import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { SUGYOT, sugyaPlace } from "@/lib/sugyot";
const description = "סוגיות יסוד למי שמתחיל גמרא: השאלה בשורה אחת, ואחריה כל צעד במהלך.";
export const metadata: Metadata = { title: "סוגיות יסוד", description, openGraph: { title: "סוגיות יסוד", description, images: [ogPage("/sugyot")] } };
export default function SugyotPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="סוגיות יסוד" d={description} scene="library-shelf" />
      <p className="mt-4 text-lg"><Link href="/aggadot" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">משלים, מעשים ומאמרים מהתלמוד</Link></p>
      <FilterList label="חיפוש לפי נושא או מסכת" unit="סוגיות" className="mt-6 border-t border-line" items={SUGYOT.map((x) => ({ k: x.r, s: `${x.t} ${x.q} ${sugyaPlace(x)}`, el: <Link href={`/sugyot/${x.r}`} className="group block border-b border-line py-6"><span className="text-muted">{sugyaPlace(x)}</span><span className="block font-serif text-3xl font-bold group-hover:text-accent">{x.t}</span><span className="mt-1 block text-lg">{x.q}</span></Link> }))} />
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">המהלכים נכתבו כאן בקיצור ובלשון של היום, כדי לפתוח את הדרך אל הגמרא עצמה. לא כל הדעות והראיות שבדף מופיעות.</p>
    </main>
  );
}
