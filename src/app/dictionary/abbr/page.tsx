import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { sets } from "@/lib/know-sets";
const description = "ראשי תיבות מספרי הקודש, ופתרון לכל אחד.";
export const metadata: Metadata = { title: "אלף ראשי תיבות", description, openGraph: { title: "אלף ראשי תיבות", description, images: [ogPage("/dictionary/abbr")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = sets("abbr"), groups = [...new Set(l.map((x) => x.g))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="אלף ראשי תיבות" d={description} scene="desk" up={{ href: "/dictionary", label: "מילון" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">אותם ראשי תיבות יכולים להתפרש בכמה דרכים, לפי הספר והמשפט. כשיש כמה פתרונות, כתובים כולם. אפשר לחפש גם בלי גרשיים.</p><nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav><FilterList label="חיפוש ראשי תיבות או מילה" unit="ערכים" className="mt-4 grid gap-x-10 sm:grid-cols-2" items={l.map(({ g, f: [a, x] }, i) => { const first = i === 0 || l[i - 1].g !== g; return { k: a, s: `${a} ${a.replace(/[״׳]/g, "")} ${a.replace("״", '"')} ${x}`, el: <>{first && <span id={`g${groups.indexOf(g)}`} className="block scroll-mt-24 pt-8 pb-2 font-serif text-2xl font-bold text-accent">{g}</span>}<p className="grid grid-cols-[6.5rem_1fr] gap-x-3 border-t border-line py-2" data-abbr><b className="font-serif text-xl">{a}</b><span className="text-lg">{x}</span></p></> }; })} /></main>;
}
