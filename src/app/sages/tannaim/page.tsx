import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import FilterList from "@/components/words/FilterList";
import TopHead from "@/components/ui/TopHead";
import { countOf } from "@/lib/count";
import { mishnahHe, mishnahHref } from "@/lib/mishnah-local";
import { softName } from "@/lib/puzzles";
import { tannaim } from "@/lib/tannaim";
const description = "חמישים מחכמי המשנה: מתי ואיפה חיו, במה נודעו, ובכמה משניות מופיע שמם.";
export const metadata: Metadata = { title: "חמישים התנאים", description, openGraph: { title: "חמישים התנאים", description, images: [ogPage("/sages")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function TannaimPage() {
  const list = tannaim(), items = list.map((t) => { const max = Math.max(1, ...t.seder.map((s) => s[1])); return { k: t.n, s: `${t.n} ${t.place} ${t.era} ${t.x}`, el: <article className="grid gap-x-10 gap-y-4 py-8 md:grid-cols-[1.4fr_1fr]" data-tanna><div><h2 className="font-serif text-3xl font-bold">{t.n}</h2><p className="text-muted">{t.era}. {t.place}</p><p className="mt-2 text-xl leading-relaxed">{t.x}</p><details className="mt-2"><summary className="min-h-11 cursor-pointer text-lg text-accent">משניות לדוגמה</summary>{t.samples.map((m) => <div key={mishnahHref(m)} className="mt-2"><Link href={mishnahHref(m)} className={LINK}>{mishnahHe(m)}</Link><p className="font-serif text-xl leading-loose">{softName(m.t.replace(/<[^>]+>/g, ""))}</p></div>)}</details></div>
    <div><p className="text-lg"><b className="font-serif text-3xl">{t.count}</b> {t.count === 1 ? "משנה" : "משניות"}{t.count > 5 && <span className="text-muted">, הכי הרבה במסכת {t.top.replace(/^משנה /, "")}</span>}</p>{t.count > 5 && <ul className="mt-2 space-y-1">{t.seder.map(([s, n]) => <li key={s} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-2"><span>{s.replace("סדר ", "")}</span><span aria-hidden="true" className="h-2 bg-accent" style={{ width: `${(n / max) * 100}%` }} /><span className="text-muted">{n}</span></li>)}</ul>}</div></article> }; });
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="חמישים התנאים" d={description} scene="tzfat" up={{ href: "/sages", label: "חכמי ישראל" }} /><p className="mt-6 max-w-2xl text-lg text-muted">הספירה נעשתה לפי השם שכתוב במשנה, ולכן היא קרובה ולא מדויקת: יש שמות שמשותפים לשני חכמים, ויש חילופי נוסח. {countOf(list.length, "חכמים")} ברשימה.</p><FilterList label="חיפוש לפי שם או מקום" unit="חכמים" items={items} className="mt-6 divide-y divide-line border-y border-line" /></main>;
}
