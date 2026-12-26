import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import AutoRefresh from "@/components/school/AutoRefresh";
import FullButton from "@/components/teach/FullButton";
import { Art } from "@/components/teach/Sheets";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID_SCENE } from "@/components/ui/PageScene";
import { middaOf } from "@/data/middot";
import PUPIL from "@/data/pupil-words.json";
import { nextHoliday } from "@/data/holidays";
import { KID, parashot } from "@/lib/alon";
import { countOf } from "@/lib/count";
import { addDays, gregDate, hebrewDate, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { hdate, parashaOf, utc } from "@/lib/hebrew-year";
import { hebrewDateParts } from "@/lib/lashon";
import { hebrewMonthName } from "@/lib/month-names";
import { softName } from "@/lib/puzzles";
import { bookHe, hebNumeral } from "@/lib/story-labels";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";
import { nextFriday } from "@/lib/zmanim";

export const dynamic = "force-dynamic";
const description = "לוח קיר למסך הכיתה: התאריך, הפרשה, מילת היום, מידת החודש והחג הבא. מתעדכן לבד בכל יום.";
export const metadata: Metadata = { title: "לוח הכיתה", description, openGraph: { title: "לוח הכיתה", description, images: [ogPage("/teach/board")] } };
export default function ClassBoard() {
  const iso = todayIso(), date = parseIso(iso)!, h = hdate(utc(iso)), sat = addDays(toIso(nextFriday(date)), 1), list = parashot(), pars = parashaOf(utc(sat)).map((n) => list[n - 1]), p = pars[0], k = p && KID[p.id];
  const words = PUPIL as unknown as [string, string][], w = words[Math.floor(utc(iso).getTime() / 864e5) % words.length], d = middaOf(h.m), [b, c, v] = d.v.split("."), week = Math.min(3, Math.floor((h.d - 1) / 7.5)), nx = nextHoliday(date, (x) => hebrewDateParts(x)!, 60);
  return (
    <main className="mx-auto max-w-7xl px-4 py-8"><AutoRefresh />
      <div className="no-print flex flex-wrap items-center justify-between gap-4"><Breadcrumbs items={[{ href: "/teach", label: "למורים" }, { label: "לוח הכיתה" }]} /><FullButton target="class-board" /></div>
      <h1 className="sr-only">לוח הכיתה</h1>
      <div className="clb" id="class-board" data-class-board>
        <section className="clb-d"><h2>{hebrewDate(date)}</h2><p>{gregDate(date)}</p></section>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <section className="clb-p"><img src={`/scenes/${(p && KID_SCENE[p.id]) ?? "shabbat"}.webp`} alt="" /><div><p>{p ? "פרשת השבוע" : "השבת"}</p><h2>{pars.length ? pars.map((x) => x.he).join("־") : "שבת וחג"}</h2>{k && <><blockquote>{softName(k.v[3])}</blockquote><cite>{bookHe(k.v[0])} {hebNumeral(k.v[1])}, {hebNumeral(k.v[2])}</cite></>}</div></section>
        <section className="clb-n clb-y"><h3>מילת היום</h3><b>{w[0]}</b><p>{w[1]}</p></section>
        <section className="clb-n clb-g"><Art k={d.art} /><h3>מידת חודש {hebrewMonthName(h)}</h3><b>{d.t}</b><p>{softName(plainText(localBook(b)![Number(c) - 1][Number(v) - 1]))} <small>({verseRef(d.v)})</small></p><p className="clb-w">השבוע: {d.do[week]}</p></section>
        {k && <section className="clb-n clb-b"><h3>שאלת השבוע</h3><p className="clb-q">{k.d}</p></section>}
        {nx && <section className="clb-n clb-r"><h3>החג הבא</h3><b>{nx.holiday.he}</b><p>{nx.inDays === 0 ? "היום!" : nx.inDays === 1 ? "מחר" : `בעוד ${countOf(nx.inDays, "ימים")}`}</p></section>}
      </div>
      {p && <p className="no-print mt-6 flex flex-wrap gap-3"><Link href={`/teach/lesson?p=${p.id}`} className="btn btn-2">שיעור על הפרשה</Link><Link href={`/teach/print/poster?p=${p.id}`} className="btn btn-2">פוסטר לקיר</Link><Link href="/teach/print/midda" className="btn btn-2">לוח המידה להדפסה</Link></p>}
    </main>
  );
}
