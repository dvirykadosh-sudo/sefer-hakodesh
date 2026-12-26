import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot } from "@/lib/alon";
import { addDays, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { parashaOf, utc } from "@/lib/hebrew-year";
import { nextFriday } from "@/lib/zmanim";

const description = "עשר דקות של לימוד להורה ולילד, לפי הפרשה: מספרים, שואלים, עושים.";
export const metadata: Metadata = { title: "לימוד הורים וילדים", description, openGraph: { title: "לימוד הורים וילדים", description, images: [ogPage("/family")] } };
const TIPS = ["קובעים זמן קבוע, קצר ונעים. עדיף חמש דקות בכל שבוע מאשר שעה פעם בחודש.", "נותנים לילד לשאול ראשון. לא יודעים? כותבים את השאלה ומחפשים יחד.", "לא מתקנים כל טעות. קודם מקשיבים עד הסוף.", "מסיימים במילה טובה אחת על משהו שהילד אמר."];

export default async function FamilyPage({ searchParams }: { searchParams: Promise<{ p?: string | string[] }> }) {
  const want = (await searchParams).p, list = parashot();
  const sat = addDays(toIso(nextFriday(parseIso(todayIso())!)), 1);
  const p = list.find((x) => x.id === want) ?? list[(parashaOf(utc(sat))[0] ?? 1) - 1], k = KID[p.id];
  const h2 = "font-serif text-3xl font-bold", min = "text-accent";
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ label: "לימוד הורים וילדים" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לימוד הורים וילדים</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">עשר דקות על פרשת {p.he}. בלי הכנה מראש.</p>
      <form className="no-print mt-6 flex flex-wrap items-end gap-3"><label>פרשה<select name="p" key={p.id} defaultValue={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{list.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">הצגה</button></form>
      <ol data-family>
        <li className="mt-10"><p className={min}>3 דקות</p><h2 className={h2}>מספרים</h2><p className="mt-3 text-xl leading-loose">{k.b}</p></li>
        <li className="mt-10"><p className={min}>3 דקות</p><h2 className={h2}>שואלים</h2><ul className="mt-2 text-lg">{k.q.map(([q, a]) => <li key={q} className="py-1">{q} <span className="text-muted">({a})</span></li>)}</ul></li>
        <li className="mt-10"><p className={min}>2 דקות</p><h2 className={h2}>מדברים</h2><p className="mt-3 text-xl leading-relaxed">{k.d}</p></li>
        <li className="mt-10"><p className={min}>2 דקות</p><h2 className={h2}>לוקחים לשבוע</h2><p className="mt-3 text-xl leading-relaxed">{k.m}</p></li>
      </ol>
      <section className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="fa-t"><h2 id="fa-t" className="font-serif text-2xl font-bold">להורה</h2><ul className="mt-2 list-disc ps-5 text-lg leading-loose">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul></section>
      <p className="no-print mt-8"><Link href="/family/bless" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">ברכת הבנים עם שמות הילדים</Link></p>
      <p className="no-print mt-8 flex flex-wrap items-center gap-x-8 gap-y-3"><PrintButton label="הדפסה" /><Link href={`/alon?p=${p.id}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">עלון לפי גיל</Link><Link href={`/kids/${p.id}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">הסיפור במסך מלא</Link></p>
    </main>
  );
}
