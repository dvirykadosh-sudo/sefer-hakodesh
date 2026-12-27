import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EnglishLink from "@/components/school/EnglishLink";
import PrintButton from "@/components/school/PrintButton";
import { PARASHOT } from "@/data/parashot";
import EN from "@/data/world/en.json";
import ES from "@/data/world/es.json";
import FR from "@/data/world/fr.json";
import RU from "@/data/world/ru.json";
import { parseIso, todayIso } from "@/lib/halacha-days";
import { parashaOf, plus, utc } from "@/lib/hebrew-year";
import { WORLD_MENU, WORLD_MENU_NOTE, WORLD_MENU_TITLE } from "@/data/world/menu";
import { softName } from "@/lib/puzzles";
import { CITIES, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";

const ALL = { en: EN, fr: FR, es: ES, ru: RU };
type Lang = keyof typeof ALL;
const ABROAD = ["jerusalem", "new-york", "los-angeles", "london", "paris", "antwerp", "moscow", "buenos-aires", "johannesburg", "melbourne"];
const isLang = (l: string): l is Lang => Object.hasOwn(ALL, l);
type Props = { params: Promise<{ lang: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { ui } = ALL[lang];
  return { title: { absolute: `${ui.title} · Sefer HaKodesh` }, description: ui.desc, alternates: { canonical: `/world/${lang}`, languages: { he: "/", ...Object.fromEntries(Object.keys(ALL).map((l) => [l, `/world/${l}`])) } }, openGraph: { title: ui.title, description: ui.desc, images: [ogPage("/world")] } };
}

export default async function WorldPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = ALL[lang], t = d.ui, today = todayIso(), fri = nextFriday(parseIso(today)!);
  let sat = plus(utc(today), 6 - utc(today).getUTCDay());
  for (let i = 0; i < 5 && !parashaOf(sat).length; i++) sat = plus(sat, 7);
  const now = parashaOf(sat).map((n) => n - 1);
  const href = (i: number) => `/study/${PARASHOT[i].book}.${PARASHOT[i].start[0]}`;
  const H = "font-serif text-3xl font-bold sm:text-4xl", sec = "mt-14 border-t border-line pt-8 scroll-mt-24";
  const parts = [["week", t.week], ["times", t.times], ["bless", t.bless], ["verses", t.verses], ["dict", t.dict], ["all", t.all], ["site", WORLD_MENU_TITLE[lang]]];
  return (
    <main lang={lang} dir="ltr" className="mx-auto max-w-4xl px-4 py-8 text-start" data-world={lang}>
      <nav aria-label={t.langs} className="no-print flex flex-wrap gap-x-6">{(Object.keys(ALL) as Lang[]).map((l) => <Link key={l} href={`/world/${l}`} lang={l} aria-current={l === lang ? "page" : undefined} className={`inline-flex min-h-11 items-center ${l === lang ? "font-bold" : "text-accent underline underline-offset-4"}`}>{ALL[l].ui.name}</Link>)}<Link href="/" lang="he" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">עברית</Link></nav>
      <h1 className="mt-6 font-serif text-4xl font-bold sm:text-6xl">{t.title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{t.desc}</p>
      <p className="mt-2 max-w-2xl text-muted">{t.note}</p>
      <nav aria-label={t.title} className="no-print mt-6 flex flex-wrap gap-x-6">{parts.map(([id, x]) => <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{x}</a>)}</nav>
      <section id="week" className={sec} aria-labelledby="w-1"><h2 id="w-1" className={H}>{t.week}</h2>
        {now.map((i) => <div key={i} className="mt-5"><h3 className="font-serif text-2xl font-bold">{d.parashot[i][0]} <span lang="he" dir="rtl" className="text-muted">{PARASHOT[i].he}</span></h3><p className="mt-2 text-xl leading-relaxed">{d.parashot[i][1]}</p><p className="no-print mt-4"><EnglishLink href={href(i)}>{t.open}</EnglishLink></p></div>)}
        <p className="mt-4 text-muted">{t.sched}</p></section>
      <section id="times" className={sec} aria-labelledby="w-2"><h2 id="w-2" className={H}>{t.times}</h2>
        <table className="mt-4 w-full text-lg"><thead><tr className="border-b border-line"><th className="py-2 text-start">{t.city}</th><th className="text-start">{t.light}</th><th className="text-start">{t.ends}</th></tr></thead>
          <tbody>{ABROAD.map((id, i) => { const c = CITIES.find((x) => x.id === id)!, z = shabbatTimes(fri, c); return <tr key={id} className="border-b border-line"><th scope="row" className="py-2 text-start font-normal">{d.city[i]}</th><td>{fmtTime(z.candles, c.tz)}</td><td>{fmtTime(z.havdalah, c.tz)}</td></tr>; })}</tbody></table>
        <p className="mt-3 text-muted">{t.tnote}</p></section>
      <section id="bless" className={sec} aria-labelledby="w-3"><h2 id="w-3" className={H}>{t.bless}</h2><p className="mt-2 text-muted">{t.bnote}</p>
        <ul>{d.bless.map((b) => <li key={b.t} className="break-inside-avoid border-b border-line py-6"><h3 className="font-serif text-2xl font-bold">{b.t}</h3><p lang="he" dir="rtl" className="text-source mt-2 text-2xl">{b.he}</p><p className="mt-2 text-lg italic">{b.tr}</p><p className="mt-1 text-lg">{b.x}</p></li>)}</ul></section>
      <section id="verses" className={sec} aria-labelledby="w-4"><h2 id="w-4" className={H}>{t.verses}</h2>
        <ul>{d.verses.map((v) => <li key={v.u} className="break-inside-avoid border-b border-line py-6"><p lang="he" dir="rtl" className="text-source text-2xl">{softName(v.he)}</p><p className="mt-2 text-xl leading-relaxed">{v.x}</p><Link href={`/study/${v.u}`} prefetch={false} lang="en" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{v.r}</Link></li>)}</ul></section>
      <section id="dict" className={sec} aria-labelledby="w-5"><h2 id="w-5" className={H}>{t.dict}</h2>
        <dl className="mt-3 text-lg">{d.dict.map(([he, w, x]) => <div key={he} className="break-inside-avoid border-b border-line py-3 sm:grid sm:grid-cols-[14rem_1fr]"><dt className="font-bold">{w} <span lang="he" className="font-serif text-xl text-accent">{he}</span></dt><dd>{x}</dd></div>)}</dl></section>
      <section id="all" className={sec} aria-labelledby="w-6"><h2 id="w-6" className={H}>{t.all}</h2>
        <ol data-world-all>{d.parashot.map(([n, x], i) => <li key={n} className="break-inside-avoid border-b border-line py-4"><h3 className="font-serif text-xl font-bold">{i + 1}. {n} <span lang="he" className="text-muted">{PARASHOT[i].he}</span></h3><p className="mt-1 text-lg leading-relaxed">{x}</p></li>)}</ol></section>
      <p className="mt-8 text-muted">{t.help}</p>
      <div className="no-print mt-6"><PrintButton label={t.print} /></div>
      <section id="site" className={sec} aria-labelledby="w-9"><h2 id="w-9" className={H}>{WORLD_MENU_TITLE[lang]}</h2><p className="mt-2 text-muted">{WORLD_MENU_NOTE[lang]}</p>
        <ul className="mt-4 gap-x-10 text-lg sm:columns-2">{WORLD_MENU.map((m, i) => { const x = m[1 + ["en", "fr", "es", "ru"].indexOf(lang)]; return m[0] ? <li key={m[0]} className="break-inside-avoid"><Link href={m[0]} prefetch={false} className="inline-flex min-h-11 items-center text-accent hover:underline">{x}</Link></li> : <li key={i} className="mt-3 break-after-avoid font-serif text-2xl font-bold">{x}</li>; })}</ul></section>
    </main>
  );
}
