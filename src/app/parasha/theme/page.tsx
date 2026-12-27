import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { alonEssay, parashot } from "@/lib/alon";
import { pick } from "@/lib/community";
import { countOf } from "@/lib/count";
import { todayIso } from "@/lib/halacha-days";
import { hdate, utc } from "@/lib/hebrew-year";
import { toHebrewNumeral as hebNumeral } from "@/lib/refs";
const description = "נושא אחד מתוך הפרשה, מההתחלה ועד הסוף. בכל שנה עברית נבחר נושא אחר.";
export const metadata: Metadata = { title: "נושא השנה בפרשה", description, openGraph: { title: "נושא השנה בפרשה", description, images: [ogPage("/parasha/theme")] } };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string; y?: string }> }) {
  const sp = await searchParams, p = pick(sp.p), now = hdate(utc(todayIso())).y, y = Math.min(now + 6, Math.max(now - 3, Number(sp.y) || now)), a = alonEssay(p.code, p.id, y, 450, 6000), words = a?.ps.map((x) => x.x).join(" ").split(/\s+/).length ?? 0;
  const link = (id: string, n: number) => `/parasha/theme?p=${id}&y=${n}`;
  return <main className="mx-auto max-w-3xl px-4 py-8"><TopHead t={`פרשת ${p.he}: נושא השנה`} d={description} scene="library" up={{ href: "/week", label: "פרשת השבוע" }} />
    <form action="/parasha/theme" className="no-print mt-6 flex flex-wrap items-end gap-3"><input type="hidden" name="y" value={y} /><label className="text-lg">פרשה<select name="p" defaultValue={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-surface px-3">{parashot().map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="btn btn-1">פתיחה</button><PrintButton label="הדפסה" /></form>
    {a ? <article className="mt-10" data-theme-essay><p className="text-muted">שנת {hebNumeral(y % 1000)}, {countOf(Math.max(1, Math.round(words / 170)), "דקות")} של קריאה</p><h2 className="mt-1 font-serif text-5xl font-bold leading-tight">{a.t}</h2>{a.m && <p className="mt-4 border-s-4 border-gold ps-5 text-xl leading-relaxed">{a.m}</p>}{a.ps.map((x, i) => (x.h ? <h3 key={i} className="mt-9 font-serif text-3xl font-bold">{x.x}</h3> : <p key={i} className="mt-4 font-serif text-xl leading-loose">{x.x}</p>))}<p className="no-print mt-8"><Link href={a.href} className="btn btn-2">לכל המאמרים על הפרשה</Link></p></article> : <p className="mt-10 text-lg">עוד אין מאמר ארוך לפרשה הזאת.</p>}
    <nav aria-label="שנים" className="no-print mt-10 flex justify-between gap-4 text-lg"><Link href={link(p.id, y - 1)} className="inline-flex min-h-12 items-center text-accent underline underline-offset-4">נושא של שנת {hebNumeral((y - 1) % 1000)}</Link><Link href={link(p.id, y + 1)} className="inline-flex min-h-12 items-center text-accent underline underline-offset-4">נושא של שנת {hebNumeral((y + 1) % 1000)}</Link></nav></main>;
}
