import { ogPage } from "@/lib/og";
import PageScene, { HOLIDAY_SCENE, SCENE_Y } from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import HolidayMore from "@/components/play/HolidayMore";
import HolidayPlay from "@/components/play/HolidayPlay";
import Checklist from "@/components/school/Checklist";
import { isoOf } from "@/lib/hebrew-year";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { scene } from "@/data/kid-art";
import { AGES, HOLIDAYS } from "@/lib/alon";
import { gregDate, hebrewDate, todayIso } from "@/lib/halacha-days";
import { daysTo, HOLIDAY_INFO, inDays, nextHoliday } from "@/lib/holidays";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { getStory } from "@/lib/stories";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
const find = (id: string) => HOLIDAYS.find((h) => h.id === id);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const h = find((await params).id);
  return h ? { title: h.he, description: h.essay.m, openGraph: { title: h.he, description: h.essay.m, images: [ogPage("/holidays")] } } : {};
}
const MORE: Record<string, [string, string][]> = { pesach: [["/bedika", "מפת בדיקת חמץ"], ["/haggadah", "הגדה עם פירוש"], ["/haggadah/kids", "הסדר לילדים"], ["/haggadah/questions", "שאלות לפי גיל"]], sukkot: [["/minim", "בחירת ארבעת המינים"]] };
const H = "font-serif text-3xl font-bold";
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";

export default async function HolidayPage({ params }: Props) {
  const h = find((await params).id);
  if (!h) notFound();
  const info = HOLIDAY_INFO[h.id], today = todayIso(), day = nextHoliday(h.id, today), story = getStory(h.story);
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" data-holiday={h.id}>
      {HOLIDAY_SCENE[h.id] && <PageScene name={HOLIDAY_SCENE[h.id]} y={SCENE_Y[HOLIDAY_SCENE[h.id]] ?? "55%"} />}
      <div className="no-print"><Breadcrumbs items={[{ href: "/holidays", label: "חגים ומועדים" }, { label: h.he }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{h.he}</h1>
      <p className="mt-3 text-lg text-muted">{hebrewDate(day)}, {gregDate(day)}. {inDays(daysTo(day, today))}. נכנס בערב הקודם.</p>
      <div className="mt-6" dangerouslySetInnerHTML={{ __html: scene(h.kid.mo) }} />
      <HolidayPlay id={h.id} />
      <HolidayMore id={h.id} />
      <section className="mt-12" aria-labelledby="h-e"><h2 id="h-e" className={H}>{h.essay.t}</h2>
        <div className="mt-4 space-y-4 text-xl leading-relaxed">{h.essay.ps.map((p) => <p key={p}>{p}</p>)}<p className="font-serif font-bold text-accent">{h.essay.m}</p></div></section>
      <section className="mt-12" aria-labelledby="h-s"><h2 id="h-s" className={H}>המקור</h2>
        <ul className="mt-2 flex flex-wrap gap-x-8">{info.src.map((r) => <li key={r}><Link href={studyHref(r)} className={A}>{heRefFromUrl(r)}</Link></li>)}</ul></section>
      <section className="mt-12" aria-labelledby="h-p"><h2 id="h-p" className={H}>מתכוננים</h2>
        <Checklist id={`${h.id}:${isoOf(day)}`} items={info.prep} />
        <p className="mt-3 flex flex-wrap gap-x-8"><Link href={`/holidays/${h.id}/prepare`} className={A}>הכנה בשלושים יום</Link>{(MORE[h.id] ?? []).map(([u, t]) => <Link key={u} href={u} className={A}>{t}</Link>)}</p>
        <p className="mt-4 text-muted">המנהגים שונים מקהילה לקהילה. במעשה שואלים רב.</p></section>
      {story && <section className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="h-t"><h2 id="h-t" className={H}>{story.t}</h2><p className="mt-3 text-lg leading-relaxed">{story.tale}</p><p className="mt-3 font-serif text-xl font-semibold">{story.hal}</p><Link href={`/stories/${story.id}`} className={`${A} mt-2`}>הסיפור המלא וההלכה</Link></section>}
      <section className="no-print mt-12" aria-labelledby="h-l"><h2 id="h-l" className={H}>לתפילה וללימוד</h2>
        <ul className="mt-2 flex flex-wrap gap-x-8">{info.links.map(([u, t]) => <li key={u}><Link href={u} className={A}>{t}</Link></li>)}<li><Link href={`/kids/${h.id}`} className={A}>הסיפור לילדים</Link></li></ul></section>
      <section className="no-print mt-12" aria-labelledby="h-a"><h2 id="h-a" className={H}>עלון להדפסה</h2>
        <ul className="mt-2 flex flex-wrap gap-x-8">{AGES.map((a) => <li key={a.id}><Link href={`/alon?g=${a.id}&p=${h.id}`} className={A}>{a.he}</Link></li>)}</ul></section>
      <div className="no-print mt-12"><PrintButton label="הדפסת הדף" /></div>
    </main>
  );
}
