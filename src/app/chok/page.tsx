import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChokTools, { ChokMark, ChokText } from "@/components/school/ChokTools";
import Listen from "@/components/school/Listen";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { parashot } from "@/lib/alon";
import { CHOK_DAYS, getChok, type ChokDay, type ChokVerses } from "@/lib/chok";
import { todayIso } from "@/lib/halacha-days";
import { hdate, isoOf, parashaOf, plus, utc } from "@/lib/hebrew-year";
import { softName } from "@/lib/puzzles";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";

export const dynamic = "force-dynamic";
const description = "סדר לימוד קבוע לכל יום לפי פרשת השבוע: תורה, נביאים, כתובים ומשנה.";
export const metadata: Metadata = { title: "חק לישראל", description, alternates: { canonical: "/chok" }, openGraph: { title: "חק לישראל", description, images: [ogPage("/chok")] } };
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";

function Verses({ x }: { x: ChokVerses }) {
  return <>{x.v.map(([c, v, t], i) => <p key={`${c}:${v}`} className="mt-2">{(!i || x.v[i - 1][0] !== c) && <b className="block text-base text-accent">פרק {toHebrewNumeral(c)}</b>}<span className="text-base text-muted">{toHebrewNumeral(v, false)} </span>{softName(t)}</p>)}</>;
}
const refOf = (x: ChokVerses) => { const b = x.b.replace(/ /g, "_"), [c, v] = x.v[0], z = x.v[x.v.length - 1]; return { href: `/study/${b}.${c}.${v}`, he: `${heRefFromUrl(`${b}.${c}`)}, ${toHebrewNumeral(v)} עד ${z[0] === c ? "" : `${toHebrewNumeral(z[0])}, `}${toHebrewNumeral(z[1])}` }; };

function Day({ d, n, mark }: { d: ChokDay; n: number; mark: string }) {
  const parts = ([["torah", "תורה", d.torah], ["nevi", n === 6 ? "נביאים, ההפטרה" : "נביאים", d.nevi], ["ketu", "כתובים", d.ketu]] as const).filter((p) => p[2]?.v.length);
  const h3 = "font-serif text-3xl font-bold", sec = "mt-10 border-t border-line pt-6";
  return (
    <>
      {parts.map(([k, he, x]) => { const r = refOf(x!); return <section key={k} className={sec} data-part={k}><h3 className={h3}>{he}</h3><Link href={r.href} prefetch={false} className={A}>{r.he}</Link><div className="text-source mt-1"><Verses x={x!} /></div><ChokMark id={`${mark}:${n}:${k}`} label={`למדתי ${he.split(",")[0]}`} /></section>; })}
      {d.mish && <section className={sec} data-part="mish"><h3 className={h3}>משנה</h3><Link href={`/study/Mishnah_${d.mish.t}.${d.mish.c}`} prefetch={false} className={A}>{d.mish.he}, פרק {toHebrewNumeral(d.mish.c)}</Link><div className="text-source mt-1">{d.mish.v.map((t, i) => <p key={i} className="mt-3"><b className="text-base text-accent">{toHebrewNumeral(i + 1, false)}. </b>{t}</p>)}</div><ChokMark id={`${mark}:${n}:mish`} label="למדתי משנה" /></section>}
      {!d.mish && n !== 5 && <section className={sec}><h3 className={h3}>משנה</h3><p className="mt-2 text-lg">לא מצאנו מקור ברור לפרק של היום. אפשר ללמוד אותו מהספר המודפס.</p></section>}
      {n < 5 && !d.nevi?.v.length && <section className={sec}><h3 className={h3}>נביאים</h3><p className="mt-2 text-lg">הספר שממנו לומדים השבוע הסתיים, ולא מצאנו מקור למה שלומדים היום.</p></section>}
      {d.ram && <section className={sec}><h3 className={h3}>הלכה מהרמב״ם</h3><Link href={`/study/Mishneh_Torah,_${d.ram[1]}.${d.ram[2]}.${d.ram[3]}`} prefetch={false} className={`${A} text-lg`}>הלכות {d.ram[0]}, פרק {toHebrewNumeral(d.ram[2])}, הלכה {toHebrewNumeral(d.ram[3])}{d.ram[4] > d.ram[3] ? ` עד ${toHebrewNumeral(d.ram[4])}` : ""}</Link></section>}
      {(d.gem || d.zoh) && <section className={sec}><h3 className={h3}>גמרא וזוהר</h3>{d.gem && <p className="mt-2 text-lg">גמרא: מסכת {d.gem[0]}, דף {d.gem[1]}</p>}{d.zoh && <p className="mt-1 text-lg">זוהר: חלק {d.zoh[0]}, דף {d.zoh[1]}</p>}</section>}
    </>
  );
}

export default async function ChokPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams, list = parashot(), today = todayIso(), wd = utc(today).getUTCDay();
  let sat = plus(utc(today), 6 - wd);
  for (let i = 0; i < 5 && !parashaOf(sat).length; i++) sat = plus(sat, 7);
  const now = parashaOf(sat).map((n) => list[n - 1]), cur = now[0] ?? list[0];
  const p = list.find((x) => x.id === q.p) ?? cur, c = getChok(`${p.code}/${p.id}`);
  if (!c) notFound();
  // ראשון עד חמישי הם 0 עד 4, שישי הוא 6. בשבת מוצג יום שישי, להשלמה
  const auto = wd < 5 ? wd : 6, want = typeof q.d === "string" && /^[1-7]$/.test(q.d) ? Number(q.d) - 1 : auto, week = q.week === "1";
  const mark = `${hdate(sat).y}:${p.id}`, url = (d: number) => `/chok?p=${p.id}&d=${d + 1}`;
  const keys = c.days.map((d, n) => (["torah", "nevi", "ketu", "mish"] as const).filter((k) => (k === "mish" ? d.mish : d[k]?.v.length)).map((k) => `${mark}:${n}:${k}`));
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ label: "חק לישראל" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">חק לישראל</h1>
      <p className="mt-4 text-xl text-muted">פרשת {p.he}{week ? ", כל השבוע" : `, ${CHOK_DAYS[want]}`}</p>
      <form className="no-print mt-6 flex flex-wrap items-end gap-3"><label>פרשה<select key={p.id} name="p" defaultValue={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{list.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><input type="hidden" name="d" value={want + 1} /><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">הצגה</button></form>
      {now.length === 2 && <p className="no-print mt-3">השבוע שתי פרשות: {now.map((x) => <Link key={x.id} href={`/chok?p=${x.id}&d=${want + 1}`} className={`${A} me-5`}>{x.he}</Link>)}</p>}
      <nav aria-label="ימי השבוע" className="no-print mt-6 flex flex-wrap gap-2">{CHOK_DAYS.map((t, n) => <Link key={t} href={url(n)} prefetch={false} aria-current={!week && n === want ? "page" : undefined} className={`press inline-flex min-h-12 items-center rounded-lg border px-4 font-semibold ${!week && n === want ? "border-accent bg-accent text-bg" : "border-line hover:border-accent"}`}>{t.replace("יום ", "")}</Link>)}</nav>
      {wd === 6 && p.id === cur.id && <p className="no-print mt-4 text-lg">בשבת אין סדר קבוע. אפשר להשלים את מה שנשאר מהשבוע.</p>}
      <ChokTools keys={keys} days={CHOK_DAYS} urls={CHOK_DAYS.map((_, n) => url(n))} upto={p.id !== cur.id ? -1 : wd === 6 ? 7 : wd === 5 ? 6 : wd} current={week ? -1 : want} weekUrl={`/chok?p=${p.id}&week=1`} week={week} />
      <Listen target="[data-chok]" />
      <ChokText>{week ? c.days.map((d, n) => <section key={n} className="mt-14 break-before-page"><h2 className="font-serif text-4xl font-bold text-accent">{CHOK_DAYS[n]}</h2><Day d={d} n={n} mark={mark} /></section>) : <><h2 className="mt-10 font-serif text-4xl font-bold text-accent">{CHOK_DAYS[want]}</h2><Day d={c.days[want]} n={want} mark={mark} /></>}</ChokText>
      <section className="no-print mt-14 border-t border-line pt-8 text-lg leading-loose"><h2 className="font-serif text-3xl font-bold">מאיפה הסדר</h2>
        <p className="mt-3">מניין הפסוקים מובא ב<Link href="/study/Sha'ar_HaMitzvot,_Vaetchanan.1" prefetch={false} className="text-accent underline underline-offset-4">שער המצוות, פרשת ואתחנן</Link>: שישה פסוקים ביום ראשון, ארבעה בשני, חמישה בשלישי, שישה ברביעי וחמישה בחמישי. בליל שישי לומדים עוד עשרים ושישה פסוקים מהתורה. שם כתוב לקרוא כל פסוק פעמיים, ופעם אחת תרגום.</p>
        <p className="mt-3">את המקומות בנביאים, בכתובים ובמשנה חישבנו לפי הכלל שבסדר המודפס, והשווינו לימים שתועדו ב<a href="https://he.wikisource.org/wiki/חק_לישראל" target="_blank" rel="noreferrer" className="text-accent underline underline-offset-4">ויקיטקסט</a> בשמונה פרשות. בשאר הפרשות ייתכנו הבדלים מהספר המודפס.</p>
        <p className="mt-3">בחק המודפס יש גם גמרא, זוהר, הלכה ומוסר לכל יום. גמרא, זוהר ורמב״ם מוצגים כאן רק בימים שמצאנו להם מקור. להלכה אפשר ללמוד את <Link href="/halacha" className="text-accent underline underline-offset-4">ההלכה היומית</Link>.</p>
        <p className="mt-3 text-base text-muted">נוסח התנ״ך: מקרא על פי המסורה, CC BY-SA. נוסח המשנה: תורת אמת 357, CC BY-NC. שניהם מתוך Sefaria.</p></section>
    </main>
  );
}
