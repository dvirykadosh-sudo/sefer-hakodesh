import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { heRef, sets } from "@/lib/know-sets";
const description = "שכנים, עבודה, כעס, סביבה וחינוך: שאלות של היום, והדף שדן בהן.";
export const metadata: Metadata = { title: "מפתח נושאים לתלמוד", description, openGraph: { title: "מפתח נושאים לתלמוד", description, images: [ogPage("/sugyot/topics")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("talmud-topics"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="מפתח נושאים לתלמוד" d={description} scene="beit-midrash" up={{ href: "/sugyot", label: "סוגיות" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">{l.length} נושאים בשמות מוכרים. המשפט הוא פתיחה, והדיון עצמו נמצא בדף. אין לומדים מכאן הלכה למעשה.</p><nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav><FilterList label="חיפוש נושא" unit="נושאים" className="mt-4" items={l.map(({ g, f: [t, x, ref] }, i) => { const first = i === 0 || l[i - 1].g !== g; return { k: t, s: `${g} ${t} ${x} ${heRef(ref)}`, el: <>{first && <h2 id={`g${groups.indexOf(g)}`} className="scroll-mt-24 pt-10 pb-3 font-serif text-4xl font-bold">{g}</h2>}<Link href={`/study/${ref}`} className="grid gap-x-8 border-t border-line py-4 hover:text-accent sm:grid-cols-[15rem_1fr_auto]" data-tt><b className="font-serif text-2xl">{t}</b><span className="text-lg leading-relaxed">{x}</span><span className="text-muted">{heRef(ref)}</span></Link></> }; })} /></main>;
}
