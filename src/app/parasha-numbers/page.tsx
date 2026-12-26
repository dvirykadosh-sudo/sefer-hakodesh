import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { PARASHOT } from "@/data/parashot";
import { MASORA_SIGNS } from "@/data/masora-signs";
import { MITZVOT } from "@/lib/mitzvot";
import { parashaCount } from "@/lib/parasha-count";
import { verseRef } from "@/lib/tanakh-local";

const description = "כמה פסוקים, כמה מילים וכמה מצוות יש בכל פרשה.";
export const metadata: Metadata = { title: "הפרשות במספרים", description, openGraph: { title: "הפרשות במספרים", description, images: [ogPage("/parasha-numbers")] } };
const BOOKS = [["Genesis", "בראשית"], ["Exodus", "שמות"], ["Leviticus", "ויקרא"], ["Numbers", "במדבר"], ["Deuteronomy", "דברים"]];
export default function ParashaNumbersPage() {
  const l = PARASHOT.map((p) => ({ p, c: parashaCount(p.he)!, m: MITZVOT.filter((m) => m.b === p.book && m.c && m.v && (m.c > p.start[0] || (m.c === p.start[0] && m.v >= p.start[1])) && (m.c < p.end[0] || (m.c === p.end[0] && m.v <= p.end[1]))).length })).filter((x) => x.c), top = Math.max(...l.map((x) => x.c.verses)), by = [...l].sort((a, b) => b.c.verses - a.c.verses), tm = [...l].sort((a, b) => b.m - a.m)[0], N = (n: number) => n.toLocaleString("he-IL");
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t="הפרשות במספרים" d={description} scene="scroll-window" />
      <dl className="mt-10 grid gap-8 border-y border-line py-8 sm:grid-cols-3">{[["הפרשה הארוכה ביותר", by[0].p.he, `${N(by[0].c.verses)} פסוקים`], ["הפרשה הקצרה ביותר", by[by.length - 1].p.he, `${N(by[by.length - 1].c.verses)} פסוקים`], ["הכי הרבה מצוות", tm.p.he, `${tm.m} מצוות`]].map(([a, b, c]) => <div key={a}><dt className="text-muted">{a}</dt><dd className="font-serif text-4xl font-bold">{b}</dd><dd className="text-lg text-gold">{c}</dd></div>)}</dl>
      {BOOKS.map(([en, he]) => { const k = l.filter((x) => x.p.book === en); return <section key={en} className="mt-12"><h2 className="font-serif text-4xl font-bold">{he}</h2>
        <table className="mt-3 w-full text-lg" data-pn={en}><thead><tr className="border-b border-line text-start text-base text-muted"><th scope="col" className="py-2 text-start font-normal">פרשה</th><th scope="col" className="text-start font-normal">פסוקים</th><th scope="col" className="text-start font-normal">מילים</th><th scope="col" className="text-start font-normal">מצוות</th></tr></thead>
          <tbody>{k.map(({ p, c, m }) => <tr key={p.he} className="border-b border-line"><th scope="row" className="py-3 text-start font-serif text-xl font-bold"><Link href={`/study/${p.book}.${p.start[0]}.${p.start[1]}`} title={`מתחילה ב${verseRef(`${p.book}.${p.start[0]}.${p.start[1]}`)}`} className="inline-block py-1 hover:text-accent">{p.he}</Link>{MASORA_SIGNS[PARASHOT.indexOf(p)] && <small className="block font-sans text-base font-normal text-muted">סימן {MASORA_SIGNS[PARASHOT.indexOf(p)]}</small>}</th><td><span className="tabular-nums">{c.verses}</span><span aria-hidden className="mt-1 block h-1.5 rounded-full bg-gold" style={{ width: `${(c.verses / top) * 85}%` }} /></td><td className="tabular-nums">{N(c.words)}</td><td className="tabular-nums">{m}</td></tr>)}</tbody>
          <tfoot><tr className="font-bold"><th scope="row" className="py-3 text-start">כל הספר</th><td>{N(k.reduce((a, x) => a + x.c.verses, 0))}</td><td>{N(k.reduce((a, x) => a + x.c.words, 0))}</td><td>{k.reduce((a, x) => a + x.m, 0)}</td></tr></tfoot></table></section>; })}
      <p className="mt-8 leading-relaxed text-muted">המניין לפי נוסח המסורה ששמור באתר. מניינים אחרים שונים מעט, למשל בעשרת הדיברות. המצוות לפי מניין הרמב״ם, והן נמנות בפרשה של הפסוק שהרמב״ם מביא. מצוות בלי פסוק במניין שלו לא נספרו כאן. הסימן הוא מילה שערכה כמספר הפסוקים, כפי שרשום בחומשים בסוף הפרשה.</p>
    </main>
  );
}
