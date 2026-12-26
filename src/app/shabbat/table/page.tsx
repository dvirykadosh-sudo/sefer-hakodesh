import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { LiveTable } from "@/components/play/HolidayLive";
import Listen from "@/components/school/Listen";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { alonEssay, alonStory, KID, parashot } from "@/lib/alon";
import { addDays, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { parashaOf, utc } from "@/lib/hebrew-year";
import { nextFriday } from "@/lib/zmanim";

const description = "מה אומרים בכל סעודה: דבר תורה, סיפור והלכה, ושאלות לילדים. דף להדפסה לפני שבת.";
export const metadata: Metadata = { title: "דף לשולחן שבת", description, openGraph: { title: "דף לשולחן שבת", description, images: [ogPage("/shabbat/table")] } };
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const MEALS = ["shabbat-evening", "daytime-meal", "third-meal"];

export default async function TablePage({ searchParams }: { searchParams: Promise<{ p?: string | string[] }> }) {
  const want = (await searchParams).p, list = parashot();
  const sat = addDays(toIso(nextFriday(parseIso(todayIso())!)), 1);
  const p = list.find((x) => x.id === want) ?? list[(parashaOf(utc(sat))[0] ?? 1) - 1];
  const k = KID[p.id], story = alonStory(p.code, p.id, 0, true), essay = alonEssay(p.code, p.id, 0, 150, 420);
  const h2 = "font-serif text-3xl font-bold";
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/shabbat", label: "מרכז השבת" }, { label: "דף לשולחן" }]} /></div>
      <h1 className="no-print mt-6 font-serif text-5xl font-bold sm:text-7xl">דף לשולחן שבת</h1>
      <form className="no-print mt-6 flex flex-wrap items-end gap-3"><label>פרשה<select name="p" defaultValue={p.id} key={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{list.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">הצגה</button><PrintButton label="הדפסה" /></form>
      <LiveTable />
      <nav className="hl-menu no-print" aria-label="שלוש סעודות">{([["t1", "ליל שבת", "שיחה ושאלות", k.d], ["t2", "סעודת היום", "מאמר", essay?.t ?? ""], ["t3", "סעודה שלישית", "סיפור והלכה", story.t]] as const).map(([i, a, b, c]) => <a key={i} href={`#${i}`}><small>{a}</small><b>{b}</b><span>{c}</span></a>)}</nav>
      <Listen target="[data-table]" />
      <div data-table>
        <div className="mt-10 font-serif text-4xl font-bold">שבת פרשת {p.he}</div>
        <section className="mt-8" aria-labelledby="t1"><h2 id="t1" className={h2}>סעודת ליל שבת</h2><p className="mt-3 text-xl leading-relaxed">{k.d}</p>
          <h3 className="mt-5 text-lg font-bold">שאלות לילדים</h3><ul className="mt-1 text-lg">{k.q.map(([q, a]) => <li key={q} className="py-1">{q} <span className="text-muted">({a})</span></li>)}</ul></section>
        {essay && <section className="mt-12" aria-labelledby="t2"><h2 id="t2" className={h2}>סעודת היום: {essay.t}</h2>{essay.ps.map((x, i) => x.h ? <h3 key={i} className="mt-5 font-serif text-2xl font-bold">{x.x}</h3> : <p key={i} className="mt-3 text-lg leading-loose">{x.x}</p>)}<Link href={essay.href} className={`no-print ${A}`}>המאמר באתר</Link></section>}
        <section className="mt-12" aria-labelledby="t3"><h2 id="t3" className={h2}>סעודה שלישית: {story.t}</h2><p className="mt-3 text-lg leading-loose">{story.tale}</p><Link href={`/stories/${story.id}`} className={`no-print ${A}`}>הסיפור וההלכה שיוצאת ממנו</Link></section>
      </div>
      <p className="no-print mt-8 flex flex-wrap gap-x-8">{MEALS.map((m, i) => <Link key={m} href={`/siddur/${m}`} className={A}>{["ליל שבת בסידור", "סעודת היום בסידור", "סעודה שלישית בסידור"][i]}</Link>)}</p>
    </main>
  );
}
