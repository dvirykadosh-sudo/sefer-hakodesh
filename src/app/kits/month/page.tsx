import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { HOLIDAYS } from "@/lib/alon";
import { coming, lesson } from "@/lib/community";
import { addDays, gregDate, hebrewDate, parseIso } from "@/lib/halacha-days";
import { softName } from "@/lib/puzzles";
import { storyRef } from "@/lib/stories";
import { CITIES, fmtTime, shabbatTimes } from "@/lib/zmanim";
export const dynamic = "force-dynamic";
const description = "חמישה שבועות קדימה בקובץ אחד: זמנים, פסוק, סיפור והלכה, מאמר, שאלות ומשימה.";
export const metadata: Metadata = { title: "ערכת החודש", description, openGraph: { title: "ערכת החודש", description, images: [ogPage("/kits/month")] } };
export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const q = (await searchParams).c, city = CITIES.find((x) => x.id === q) ?? CITIES[0], l = coming(35);
  return <main className="mx-auto max-w-4xl px-4 py-8" data-month><TopHead t="ערכת החודש" d={description} up={{ href: "/kits", label: "ערכות לקהילה" }} /><form className="no-print mt-6 flex flex-wrap items-end gap-3"><label className="text-lg">עיר<select key={city.id} name="c" defaultValue={city.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{CITIES.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="btn btn-2">עדכון</button><PrintButton label="הדפסת הערכה" /></form>
    <table className="mt-8 w-full text-lg"><thead><tr className="border-b border-line"><th className="py-2 text-start">מתי</th><th className="text-start">מה</th><th className="text-start">נרות</th><th className="text-start">צאת</th></tr></thead><tbody>{l.map((x) => { const z = x.code ? shabbatTimes(parseIso(addDays(x.iso, -1))!, city) : null; return <tr key={x.iso + x.id} className="border-b border-line"><td className="py-2">{gregDate(parseIso(x.iso)!)}</td><td><a href={`#${x.id}`} className="font-bold hover:text-accent">{x.he}</a></td><td>{z ? fmtTime(z.candles, city.tz) : ""}</td><td>{z ? fmtTime(z.havdalah, city.tz) : ""}</td></tr>; })}</tbody></table>
    {l.map((x) => { const H = <><p className="text-gold">{hebrewDate(parseIso(x.iso)!)}</p><h2 className="font-serif text-5xl font-bold">{x.he}</h2></>, cls = "mt-12 break-before-page scroll-mt-24 border-t border-line pt-6 text-xl leading-relaxed", h = HOLIDAYS.find((y) => y.id === x.id);
      if (h) return <section key={x.id} id={x.id} className={cls}>{H}<p className="mt-3">{h.kid.b}</p><h3 className="mt-5 font-serif text-3xl font-bold">{h.essay.t}</h3>{h.essay.ps.map((p, i) => <p key={i} className="mt-2">{p}</p>)}<p className="mt-4"><b>לשולחן: </b>{h.kid.d}</p></section>;
      const { k, story, essay } = lesson(x.id); return <section key={x.id} id={x.id} className={cls}>{H}<p className="mt-3 font-serif text-2xl leading-loose">{softName(String(k.v[3]))}</p><p className="mt-3"><b>לשולחן: </b>{k.d}</p><p><b>משימה: </b>{k.m}</p><h3 className="mt-5 font-serif text-3xl font-bold">{story.t}</h3><p className="mt-2">{story.tale}</p><p className="mt-2"><b>ולהלכה: </b>{story.hal} <small className="text-muted">({storyRef(story)})</small></p>{essay && <><h3 className="mt-5 font-serif text-3xl font-bold">{essay.t}</h3>{essay.ps.map((p, i) => (p.h ? <h4 key={i} className="mt-3 font-bold">{p.x}</h4> : <p key={i} className="mt-2">{p.x}</p>))}</>}<p className="no-print mt-3"><Link href={`/kits/quarter?p=${x.id}`} className="text-accent underline">שיעור של רבע שעה</Link></p></section>; })}</main>;
}
