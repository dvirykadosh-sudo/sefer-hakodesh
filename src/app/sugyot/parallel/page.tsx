import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { heRef, sets } from "@/lib/know-sets";
const description = "אותו נושא בשני התלמודים: מה שואל הבבלי, ומה אומר הירושלמי.";
export const metadata: Metadata = { title: "בבלי וירושלמי זה מול זה", description, openGraph: { title: "בבלי וירושלמי זה מול זה", description, images: [ogPage("/sugyot/parallel")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("yerushalmi");
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="בבלי וירושלמי זה מול זה" d={description} scene="two-ways" up={{ href: "/sugyot", label: "סוגיות" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">הבבלי נחתם בבבל והירושלמי בארץ ישראל. לעתים הם מביאים אותו סיפור בלשון אחרת. הסיכומים קצרים, ושני המקורות פתוחים בלחיצה.</p><FilterList label="חיפוש נושא" unit="נושאים" className="mt-4" items={l.map(({ f: [t, b, y, x, z] }) => ({ k: t, s: `${t} ${x} ${z}`, el: <article className="border-t border-line py-6" data-yer><h2 className="font-serif text-3xl font-bold">{t}</h2><dl className="mt-3 grid gap-x-10 gap-y-4 sm:grid-cols-2">{([["הבבלי", b, x], ["הירושלמי", `Jerusalem_Talmud_${y}`, z]] as const).map(([h, r, s]) => <div key={h}><dt className="font-bold text-accent">{h}</dt><dd className="text-lg leading-relaxed">{s}</dd><dd><Link href={`/study/${r}`} className={LINK}>{heRef(r)}</Link></dd></div>)}</dl></article> }))} /></main>;
}
