import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Prep, { type PrepDay } from "@/components/moadim/Prep";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { PREP } from "@/data/moadim";
import { HOLIDAYS } from "@/lib/alon";
import { gregDate, hebrewDate, todayIso } from "@/lib/halacha-days";
import { isoOf, plus } from "@/lib/hebrew-year";
import { nextHoliday } from "@/lib/holidays";
import { allMishnayot, mishnahHref } from "@/lib/mishnah-local";
import { hebNumeral } from "@/lib/story-labels";
import { localBook } from "@/lib/tanakh-local";
type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
const find = async (p: Props["params"]) => { const { id } = await p, h = HOLIDAYS.find((x) => x.id === id); return h && PREP[id] ? { h, x: PREP[id] } : null; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await find(params); if (!f) return { title: "הדף לא נמצא" };
  const title = `שלושים יום ל${f.h.he.replace(/^ה/, "")}`, description = `משימה קטנה ו${f.x.why}, שלושים יום לפני החג.`;
  return { title, description, openGraph: { title, description, images: [ogPage("/holidays")] } };
}
/** מחלק רשימה לשלושים ימים, שווה ככל האפשר */
const split = <T,>(l: T[], n = 30) => Array.from({ length: n }, (_, i) => l.slice(Math.floor((i * l.length) / n), Math.floor(((i + 1) * l.length) / n)));
export default async function PreparePage({ params }: Props) {
  const f = await find(params); if (!f) notFound();
  const { h, x } = f, day = nextHoliday(h.id, todayIso()), L = x.learn;
  const items = "m" in L ? allMishnayot().filter((q) => q.b.en === L.m && q.c >= (L.from ?? 1) && q.c <= (L.to ?? 99)).map((q) => ({ t: `פרק ${hebNumeral(q.c)}, משנה ${hebNumeral(q.m)}`, h: mishnahHref(q) }))
    : L.c.flatMap((c) => split(Array.from({ length: localBook(L.b)![c - 1].length }, (_, i) => i + 1), Math.ceil(30 / L.c.length)).filter((g) => g.length).map((g) => ({ t: `פרק ${hebNumeral(c)}, מפסוק ${hebNumeral(g[0])}`, h: `/study/${L.b}.${c}.${g[0]}` })));
  const parts = split(items), days: PrepDay[] = Array.from({ length: 30 }, (_, i) => { const left = 30 - i, d = plus(day, -left); return { left, date: hebrewDate(d), learn: parts[i], task: x.do.find((q) => q[0] === left)?.[1] }; });
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t={`שלושים יום: ${h.he}`} d={`״שואלין ודורשין בהלכות הפסח קודם הפסח שלשים יום״. כאן זה נעשה לכל חג: ${x.why}, ומשימה קטנה מפעם לפעם.`} up={{ href: `/holidays/${h.id}`, label: h.he }} />
    <p className="mt-4 text-lg text-muted">החג: {hebrewDate(day)}, {gregDate(day)}</p><Prep id={h.id} iso={isoOf(day)} days={days} />
    <p className="mt-6 max-w-2xl text-lg text-muted">המשימות הן הצעה, ומנהגי הקהילות שונים. במעשה שואלים רב. הסימון נשמר רק במכשיר הזה.</p><div className="no-print mt-6"><PrintButton label="הדפסה" /></div></main>;
}
