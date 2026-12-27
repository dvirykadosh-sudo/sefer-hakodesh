import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import FilterList from "@/components/words/FilterList";
import { landSages } from "@/lib/know-sets";
const description = "שמונים וארבעה חכמים מתשע ארצות וקהילות, והספרים שכתבו.";
export const metadata: Metadata = { title: "חכמים לפי ארצות", description, openGraph: { title: "חכמים לפי ארצות", description, images: [ogPage("/sages/lands")] } };
export const dynamic = "force-static";
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function Page() {
  const l = landSages(), groups = [...new Set(l.map((x) => x.land))];
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t="חכמים לפי ארצות" d={description} scene="land" up={{ href: "/sages", label: "חכמי ישראל" }} /><p className="mt-6 max-w-2xl text-lg leading-relaxed">כל חכם מופיע בארץ שבה נודע. שנים שכתוב בהן ״בערך״ אינן ידועות במדויק.</p><nav aria-label="קבוצות" className="no-print mt-5 flex flex-wrap gap-x-5">{groups.map((g, i) => <a key={g} href={`#g${i}`} className={LINK}>{g}</a>)}</nav><FilterList label="חיפוש חכם, עיר או ספר" unit="חכמים" className="mt-4" items={l.map((s, i) => { const g = s.land, first = i === 0 || l[i - 1].land !== g; return { k: s.n, s: `${g} ${s.n} ${s.place} ${s.books} ${s.x}`, el: <>{first && <h2 id={`g${groups.indexOf(g)}`} className="scroll-mt-24 pt-10 pb-3 font-serif text-4xl font-bold">{g}</h2>}<article className="grid gap-x-8 border-t border-line py-4 sm:grid-cols-[1fr_12rem]" data-land-sage><div><h3 className="font-serif text-2xl font-bold">{s.n}</h3><p className="text-lg leading-relaxed">{s.x}</p><p className="mt-1">{s.books}</p></div><p className="text-muted sm:text-end">{s.place}<br />{s.from} – {s.to}</p></article></> }; })} /></main>;
}
