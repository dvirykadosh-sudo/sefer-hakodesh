import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import Checklist from "@/components/school/Checklist";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot } from "@/lib/alon";
import { addDays, gregDate, hebrewDate, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { parashaOf, utc } from "@/lib/hebrew-year";
import { CITIES, fmtTime, nextFriday, shabbatTimes } from "@/lib/zmanim";

export const dynamic = "force-dynamic";
const description = "שבת בדף אחד: זמני כניסה ויציאה, הפרשה, הכנות, קידוש והבדלה, ושאלות לשולחן.";
export const metadata: Metadata = { title: "מרכז השבת", description, openGraph: { title: "מרכז השבת", description, images: [ogPage("/shabbat")] } };
const H = "font-serif text-3xl font-bold";
const A = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
const STEPS: [string, string, [string, string][]][] = [
  ["עד יום שישי", "קונים, מבשלים ומזמינים אורחים. לומדים את הפרשה, פעמיים בלשון התורה ופעם בתרגום.", [["/week", "פרשת השבוע"], ["/shabbat/table", "דף לשולחן שבת"], ["/dvar", "דבר תורה מוכן"]]],
  ["לפני כניסת השבת", "מכבים את מה שצריך לכבות, מכוונים שעון שבת ומטמינים את האוכל. מדליקים נרות בזמן, ולא אחריו.", [["/siddur/shabbat-candle-lighting", "הדלקת נרות"], ["/gates/melachot", "ל״ט מלאכות"]]],
  ["ליל שבת", "קבלת שבת, שלום עליכם, אשת חיל וקידוש.", [["/siddur/kabbalat-shabbat", "קבלת שבת"], ["/siddur/shabbat-evening", "קידוש וליל שבת"]]],
  ["יום השבת", "תפילה, קידוש וסעודה, וזמן ללימוד עם הילדים.", [["/siddur/daytime-meal", "סעודת היום"], ["/siddur/third-meal", "סעודה שלישית"], ["/siddur/mishna-study-for-shabbat", "משניות לשבת"]]],
  ["צאת השבת", "ממתינים לצאת הכוכבים, מתפללים ערבית ומבדילים.", [["/siddur/havdalah", "הבדלה"]]],
];

export default function ShabbatPage() {
  const fri = nextFriday(parseIso(todayIso())!), sat = addDays(toIso(fri), 1);
  const list = parashot(), pars = parashaOf(utc(sat)).map((n) => list[n - 1]);
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PageScene name="shabbat-window" y="88%" />
      <div className="no-print"><Breadcrumbs items={[{ label: "מרכז השבת" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{pars.length ? `שבת ${pars.map((p) => p.he).join("־")}` : "שבת וחג"}</h1>
      <p className="mt-3 text-lg text-muted">{hebrewDate(parseIso(sat)!)}, {gregDate(parseIso(sat)!)}</p>
      <section className="mt-10" aria-labelledby="s-z"><h2 id="s-z" className={H}>זמנים</h2>
        <table className="mt-4 w-full max-w-xl text-lg" data-shabbat-times><thead><tr className="border-b border-line text-start"><th className="py-2 text-start">עיר</th><th className="text-start">הדלקת נרות</th><th className="text-start">צאת השבת</th></tr></thead>
          <tbody>{CITIES.filter((c) => c.tz === "Asia/Jerusalem").map((c) => { const t = shabbatTimes(fri, c); return <tr key={c.id} className="border-b border-line"><th scope="row" className="py-2 text-start font-normal">{c.he}</th><td>{fmtTime(t.candles, c.tz)}</td><td>{fmtTime(t.havdalah, c.tz)}</td></tr>; })}</tbody></table>
        <p className="mt-3 text-muted">הזמנים מחושבים לפי מיקום העיר. מקדימים כמה דקות, ופועלים לפי לוח הקהילה.</p></section>
      <section className="mt-12" aria-labelledby="s-c"><h2 id="s-c" className={H}>רשימת הכנות</h2><Checklist id={`shabbat:${sat}`} items={["שתי חלות לכל סעודה", "יין או מיץ ענבים לקידוש ולהבדלה", "נרות שבת וגפרורים", "האוכל מבושל והפלטה מוכנה", "שעון שבת מכוון", "האור במקרר כבוי", "מים חמים לשבת", "בגדי שבת מוכנים", "נר הבדלה ובשמים", "הפרשה: שניים מקרא ואחד תרגום"]} /></section>
      <section className="mt-12" aria-labelledby="s-s"><h2 id="s-s" className={H}>משישי עד מוצאי שבת</h2>
        <ol className="mt-3">{STEPS.map(([h, x, l]) => <li key={h} className="border-b border-line py-5"><h3 className="font-serif text-2xl font-bold">{h}</h3><p className="mt-1 text-lg leading-relaxed">{x}</p><p className="no-print flex flex-wrap gap-x-8">{l.map(([u, t]) => <Link key={u} href={u} className={A}>{t}</Link>)}</p></li>)}</ol></section>
      {pars.map((p) => (
        <section key={p.id} className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-label={`לשולחן: ${p.he}`}>
          <h2 className={H}>לשולחן השבת: {p.he}</h2>
          <p className="mt-3 text-xl leading-relaxed">{KID[p.id].d}</p>
          <h3 className="mt-5 text-lg font-bold">לשאול את הילדים</h3>
          <ul className="mt-1 text-lg">{KID[p.id].q.map(([q, a]) => <li key={q} className="py-1">{q} <span className="text-muted">({a})</span></li>)}</ul>
          <p className="no-print mt-4 flex flex-wrap gap-x-8"><Link href="/questions" className={A}>תיבת שאלות לשולחן</Link><Link href={`/alon?p=${p.id}`} className={A}>עלון מאויר</Link><Link href={`/kids/${p.id}`} className={A}>הסיפור לילדים</Link><Link href={`/sifrei/${p.code}/${p.id}`} className={A}>לימוד הפרשה</Link></p>
        </section>
      ))}
      <div className="no-print mt-12"><PrintButton label="הדפסה לפני שבת" /></div>
    </main>
  );
}
