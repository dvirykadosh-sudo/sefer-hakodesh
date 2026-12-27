import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { CheckOne } from "@/components/school/Checklist";
import { knowSource } from "@/lib/know";
import { sets } from "@/lib/know-sets";
const description = "מן הבוקר ועד הלילה, בשבת ובחגים: משפט אחד לכל הלכה, והסעיף בשולחן ערוך.";
export const metadata: Metadata = { title: "מאה הלכות שכדאי לכל אחד לדעת", description, openGraph: { title: "מאה הלכות שכדאי לכל אחד לדעת", description, images: [ogPage("/halacha/hundred")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("hundred-halachot"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מאה הלכות שכדאי לכל אחד לדעת" d={description} scene="desk" up={{ href: "/halacha", label: "הלכה יומית" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">אלה כותרות ללימוד, ולא פסק: לכל הלכה יש פרטים, ומנהגי העדות שונים. לפני מעשה שואלים רב.</p><nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav><FilterList label="חיפוש הלכה" unit="הלכות" className="mt-4" items={l.map(({ g, f: [t, x, ref] }, i) => { const s = knowSource(ref), first = i === 0 || l[i - 1].g !== g; return { k: t, s: `${g} ${t} ${x}`, el: <>{first && <h2 id={`g${groups.indexOf(g)}`} className="scroll-mt-24 pt-10 pb-3 font-serif text-4xl font-bold">{g}</h2>}<article className="border-t border-line py-5" data-hal><h3 className="font-serif text-2xl font-bold">{t}</h3><p className="mt-1 max-w-2xl text-lg leading-relaxed">{x}</p>{s && <details><summary className="inline-flex min-h-11 cursor-pointer items-center text-accent underline underline-offset-4">{s.he}</summary><p className="max-w-2xl font-serif text-xl leading-loose">{s.v[0].t}</p><Link href={s.href} className={LINK}>לסעיף עם המפרשים</Link></details>}<CheckOne id={`hal:${t}`} label="למדתי" /></article></> }; })} /></main>;
}
