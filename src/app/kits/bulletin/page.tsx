import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { SchoolHead } from "@/components/teach/Handmade";
import TopHead from "@/components/ui/TopHead";
import { lesson, pick } from "@/lib/community";
import { hebrewDate, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { softName } from "@/lib/puzzles";
import { storyRef } from "@/lib/stories";
import { CITIES, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";
export const dynamic = "force-dynamic";
const description = "עלון לשבת בשלושה אורכים: עמוד קצר, עמוד מלא או שני עמודים, עם זמני השבת בעיר שלכם.";
export const metadata: Metadata = { title: "עלון לבית הכנסת", description, openGraph: { title: "עלון לבית הכנסת", description, images: [ogPage("/kits/bulletin")] } };
const S: [string, string][] = [["קצר", "זמנים, פסוק ושאלה"], ["בינוני", "ועוד סיפור והלכה"], ["מלא", "ועוד מאמר שלם"]];
export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string; c?: string; n?: string }> }) {
  const sp = await searchParams, s = Math.min(3, Math.max(1, Number(sp.s) || 2)), n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0)), c = CITIES.find((x) => x.id === sp.c) ?? CITIES[0], p = pick(), { k, story, essay } = lesson(p.id, n), fri = nextFriday(parseIso(todayIso())!), z = shabbatTimes(fri, c), h = "mt-6 border-t border-line pt-4 font-serif text-3xl font-bold";
  return <main className="mx-auto max-w-4xl px-4 py-8"><div className="no-print"><TopHead t="עלון לבית הכנסת" d={description} up={{ href: "/kits", label: "ערכות לקהילה" }} /><nav aria-label="אורך העלון" className="mt-6 flex flex-wrap gap-3">{S.map(([t, d], i) => <Link key={t} href={`?s=${i + 1}&c=${c.id}&n=${n}`} scroll={false} aria-current={s === i + 1 ? "page" : undefined} className={`btn ${s === i + 1 ? "btn-1" : "btn-2"}`}>{t}: {d}</Link>)}</nav><form className="mt-4 flex flex-wrap items-end gap-3"><input type="hidden" name="s" value={s} /><label className="text-lg">עיר<select key={c.id} name="c" defaultValue={c.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{CITIES.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="btn btn-2">עדכון</button><Link href={`?s=${s}&c=${c.id}&n=${n + 1}`} scroll={false} className="btn btn-2">תוכן אחר</Link><PrintButton label="הדפסה" /></form></div>
    <article className="mt-8" data-bulletin={s}><SchoolHead /><p className="text-lg text-gold">{hebrewDate(parseIso(toIso(fri))!)}</p><h2 className="font-serif text-6xl font-bold">פרשת {p.he}</h2><p className="mt-3 text-xl"><b>הדלקת נרות: </b>{fmtTime(z.candles, c.tz)} &nbsp; <b>צאת השבת: </b>{fmtTime(z.havdalah, c.tz)} ({c.he})</p><p className="mt-5 font-serif text-2xl leading-loose">{softName(String(k.v[3]))}</p><p className="mt-3 text-xl"><b>שאלה לשולחן: </b>{k.d}</p>
      {s > 1 && <><h3 className={h}>{story.t}</h3><p className="mt-2 text-xl leading-relaxed">{story.tale}</p><p className="mt-2 text-xl leading-relaxed"><b>ולהלכה: </b>{story.hal} <small className="text-muted">({storyRef(story)})</small></p></>}
      {s > 2 && essay && <><h3 className={h}>{essay.t}</h3><div className="font-serif text-xl leading-loose">{essay.ps.map((x, i) => (x.h ? <h4 key={i} className="mt-3 font-bold">{x.x}</h4> : <p key={i} className="mt-2">{x.x}</p>))}</div></>}
      <p className="mt-6 border-t border-line pt-3 text-base">הזמנים מחושבים לפי מיקום העיר. פועלים לפי לוח הקהילה. נא לשמור על קדושת הגיליון.</p></article></main>;
}
