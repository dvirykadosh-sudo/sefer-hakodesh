import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot, talks } from "@/lib/alon";
import { addDays, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { parashaOf, utc } from "@/lib/hebrew-year";
import { nextFriday } from "@/lib/zmanim";

const description = "דבר תורה לפי פרשה ולפי אורך: מחצי דקה ועד דרשה שלמה.";
export const metadata: Metadata = { title: "דבר תורה מוכן", description, openGraph: { title: "דבר תורה מוכן", description, images: [ogPage("/dvar")] } };
const LEN: [string, string, number, number][] = [["", "כל האורכים", 0, 999], ["s", "עד 3 דקות", 0, 3], ["m", "4 עד 6 דקות", 4, 6], ["l", "7 דקות ומעלה", 7, 999]];
const EVENTS: [string, string, string][] = [["ברית ופדיון", "/gates/life", "מקורות מתוך מעגל החיים"], ["בר ובת מצווה", "/bar-mitzvah", "הפרשה, ההכנה והדרשה"], ["חתונה ושבע ברכות", "/gates/life", "הפסוקים של החופה והמשתה"], ["אזכרה", "/tehillim", "פסוקים לפי אותיות השם"], ["חג", "/holidays", "מאמר ושאלות לכל חג"]];

export default async function DvarPage({ searchParams }: { searchParams: Promise<{ p?: string | string[]; l?: string | string[] }> }) {
  const s = await searchParams, list = parashot();
  const sat = addDays(toIso(nextFriday(parseIso(todayIso())!)), 1);
  const p = list.find((x) => x.id === s.p) ?? list[(parashaOf(utc(sat))[0] ?? 1) - 1];
  const len = LEN.find((x) => x[0] === s.l) ?? LEN[0];
  const hits = talks(p.code, p.id).filter((t) => t.min >= len[2] && t.min <= len[3]);
  const box = "mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3";
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PageScene name="study-room" y="70%" />
      <Breadcrumbs items={[{ label: "דבר תורה מוכן" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">דבר תורה מוכן</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים פרשה וכמה זמן יש לכם. הדקות מחושבות לפי דיבור רגוע.</p>
      <form className="mt-6 flex flex-wrap items-end gap-3" key={p.id + len[0]}><label>פרשה<select name="p" defaultValue={p.id} className={box}>{list.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><label>אורך<select name="l" defaultValue={len[0]} className={box}>{LEN.map((x) => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select></label><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">הצגה</button></form>
      <section className="mt-10 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="d-s"><h2 id="d-s" className="text-lg font-bold">חצי דקה על פרשת {p.he}</h2><p className="mt-2 font-serif text-2xl leading-relaxed">{KID[p.id].d}</p></section>
      <section className="mt-12" aria-labelledby="d-l"><h2 id="d-l" className="font-serif text-3xl font-bold">מאמרים לפרשה</h2>
        {hits.length ? <ul className="mt-2" data-talks>{hits.map((t) => <li key={t.href} className="border-b border-line py-5"><h3 className="font-serif text-2xl font-bold"><Link href={t.href} className="hover:text-accent">{t.t}</Link></h3><p className="mt-1 text-muted">{t.min === 1 ? "דקה אחת" : `${t.min} דקות`}</p><p className="mt-1 text-lg leading-relaxed">{t.m}</p></li>)}</ul> : <p className="mt-3 text-lg">אין מאמר באורך הזה לפרשה. אפשר לבחור אורך אחר.</p>}</section>
      <section className="mt-12" aria-labelledby="d-e"><h2 id="d-e" className="font-serif text-3xl font-bold">לפי אירוע</h2><ul className="mt-2">{EVENTS.map(([t, u, x]) => <li key={t} className="border-b border-line py-4"><Link href={u} className="inline-flex min-h-11 items-center font-serif text-xl font-bold hover:text-accent">{t}</Link><p className="text-muted">{x}</p></li>)}</ul></section>
    </main>
  );
}
