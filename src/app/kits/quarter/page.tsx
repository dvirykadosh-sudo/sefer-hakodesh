import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { parashot } from "@/lib/alon";
import { lesson, pick } from "@/lib/community";
import { softName } from "@/lib/puzzles";
import { storyHref, storyRef } from "@/lib/stories";
export const dynamic = "force-dynamic";
const description = "שיעור מוכן לרב לפי הפרשה: פתיחה, מקור, רעיון, הלכה וסיום, עם דקות לכל חלק.";
export const metadata: Metadata = { title: "רבע שעה בין מנחה לערבית", description, openGraph: { title: "רבע שעה בין מנחה לערבית", description, images: [ogPage("/kits/quarter")] } };
export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string; n?: string }> }) {
  const sp = await searchParams, n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0)), p = pick(sp.p), { k, story, essay } = lesson(p.id, n), h = "font-serif text-3xl font-bold", part = (m: string, t: string, body: React.ReactNode) => <section className="mt-8 grid gap-3 border-t border-line pt-6 sm:grid-cols-[6rem_1fr]"><p className="text-gold">{m}</p><div><h2 className={h}>{t}</h2>{body}</div></section>;
  return <main className="mx-auto max-w-4xl px-4 py-8" data-quarter={p.id}><TopHead t="רבע שעה בין מנחה לערבית" d={description} up={{ href: "/kits", label: "ערכות לקהילה" }} /><form className="no-print mt-6 flex flex-wrap items-end gap-3"><label className="text-lg">פרשה<select key={p.id} name="p" defaultValue={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{parashot().map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="btn btn-1">הצגה</button><Link href={`?p=${p.id}&n=${n + 1}`} scroll={false} className="btn btn-2">שיעור אחר לפרשה</Link><PrintButton label="הדפסה" /></form>
    <p className="mt-8 text-2xl font-bold">פרשת {p.he}</p>
    {part("דקה 0 עד 2", "פתיחה", <><p className="mt-2 text-xl">שואלים את הקהל, ומחכים לתשובה אחת או שתיים:</p><p className="mt-2 font-serif text-2xl">{k.d}</p></>)}
    {part("דקה 2 עד 4", "הפסוק", <p className="mt-2 font-serif text-2xl leading-loose">{softName(String(k.v[3]))}</p>)}
    {essay && part("דקה 4 עד 10", essay.t, <div className="mt-2 font-serif text-xl leading-loose">{essay.ps.map((x, i) => (x.h ? <h3 key={i} className="mt-3 font-bold">{x.x}</h3> : <p key={i} className="mt-2">{x.x}</p>))}<p className="no-print"><Link href={essay.href} className="text-accent underline">המאמר באתר</Link></p></div>)}
    {part("דקה 10 עד 13", story.t, <><p className="mt-2 text-xl leading-relaxed">{story.tale}</p><p className="mt-2 text-xl leading-relaxed"><b>ולהלכה: </b>{story.hal}</p><p><Link href={storyHref(story)} className="text-accent underline">{storyRef(story)}</Link></p></>)}
    {part("דקה 13 עד 15", "סיום", <p className="mt-2 text-xl">חוזרים על המשפט המרכזי{essay?.m ? <>: <b>{essay.m}</b></> : ""}, ומציעים מעשה אחד לשבוע: {k.m}</p>)}
    <p className="mt-8 text-lg text-muted">זמן המאמר משוער, כמאה ועשרים מילים בדקה. לפסק הלכה שואלים רב.</p></main>;
}
