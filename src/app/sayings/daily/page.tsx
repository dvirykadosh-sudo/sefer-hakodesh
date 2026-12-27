import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { todayIso } from "@/lib/halacha-days";
import { dailySayings } from "@/lib/know-sets";
const description = "365 פתגמי חז״ל, אחד לכל יום, עם הסבר קצר והמקור.";
export const metadata: Metadata = { title: "פתגם ליום", description, openGraph: { title: "פתגם ליום", description, images: [ogPage("/sayings/daily")] } };
export const dynamic = "force-dynamic";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = dailySayings(), iso = todayIso(), n = Math.floor((Date.parse(iso) - Date.parse(`${iso.slice(0, 4)}-01-01`)) / 86_400_000) % l.length, t = l[(n * 101) % l.length], groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="פתגם ליום" d={description} scene="dawn-window" up={{ href: "/sayings", label: "ביטויים" }} />
    <figure className="mt-10 rounded-2xl border border-gold p-7 text-center sm:p-12" data-today><p className="font-serif text-4xl font-bold leading-snug sm:text-5xl">{t.t}</p><p className="mx-auto mt-5 max-w-xl text-xl leading-relaxed">{t.x}</p><figcaption className="mt-3"><Link href={t.href} className={LINK}>{t.he}</Link></figcaption></figure>
    <nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav><FilterList label="חיפוש פתגם או מילה" unit="פתגמים" className="mt-4" items={l.map((s, i) => { const g = s.g, first = i === 0 || l[i - 1].g !== g; return { k: `${i}`, s: `${s.t.replace(/[\u0591-\u05c7]/g, "")} ${s.x} ${s.he}`, el: <>{first && <h2 id={`g${groups.indexOf(g)}`} className="scroll-mt-24 pt-10 pb-3 font-serif text-4xl font-bold">{g}</h2>}<article className="border-t border-line py-4" data-say><p className="font-serif text-2xl font-bold leading-relaxed">{s.t}</p><p className="text-lg leading-relaxed">{s.x} <Link href={s.href} className={LINK}>{s.he}</Link></p></article></> }; })} />
    <p className="mt-8 max-w-2xl text-muted">ההסברים נכתבו לאתר. הציטוטים נבדקו מול המקור, וחלקם הם רק תחילתו של מאמר ארוך יותר.</p></main>;
}
