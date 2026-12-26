import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ScrollView from "@/components/study/ScrollView";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PARASHOT } from "@/data/parashot";
import { toHebrewNumeral } from "@/lib/refs";
import { aliyotCount, scrollPart } from "@/lib/torah-scroll";

const description = "קריאה בטורים בלי ניקוד, עם פרשיות פתוחות וסתומות, שירת הים והאזינו בצורתן, אותיות גדולות וקטנות ונקודות.";
export const metadata: Metadata = { title: "כמו בספר תורה", description, openGraph: { title: "כמו בספר תורה", description } };
const ORD = ["כל הפרשה", "ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי"];
export default async function ScrollPage({ searchParams }: { searchParams: Promise<{ p?: string; a?: string }> }) {
  const q = await searchParams, n = Number(q.p ?? 1), a = Number(q.a ?? 1);
  if (!Number.isInteger(n) || !Number.isInteger(a)) notFound();
  const bare = scrollPart(n, a, false), full = scrollPart(n, a, true);
  if (!bare || !full) notFound();
  const at = ([c, v]: [number, number]) => `${toHebrewNumeral(c)}, ${toHebrewNumeral(v)}`;
  const P = "press inline-flex min-h-11 items-center rounded-lg border border-line px-4 hover:border-accent aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:text-bg";
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ label: "כמו בספר תורה" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">כמו בספר תורה</h1>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
      <form action="/scroll" className="no-print mt-8 flex flex-wrap items-end gap-3"><label className="text-lg">פרשה <select name="p" defaultValue={n} className="ms-2 min-h-12 rounded-lg border border-line bg-surface px-3 text-lg">{PARASHOT.map((p, i) => <option key={p.he} value={i + 1}>{p.he}</option>)}</select></label><button className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-bold text-bg">פתיחה</button></form>
      <nav aria-label="עליות" className="no-print mt-5 flex flex-wrap gap-2">{ORD.slice(0, aliyotCount(n) + 1).map((x, i) => <Link key={x} href={`/scroll?p=${n}&a=${i}`} scroll={false} aria-current={i === a ? "page" : undefined} className={P}>{x}</Link>)}</nav>
      <h2 className="mt-8 font-serif text-3xl font-bold">{bare.he}, {ORD[a]} <span className="text-xl font-normal text-muted">{at(bare.from)} עד {at(bare.to)}</span></h2>
      <ScrollView key={`${n}-${a}`} bare={bare.blocks} full={full.blocks} />
      <nav aria-label="המשך" className="no-print mt-8 flex flex-wrap justify-between gap-3">
        {a > 1 ? <Link className={P} href={`/scroll?p=${n}&a=${a - 1}`}>לעלייה הקודמת</Link> : n > 1 ? <Link className={P} href={`/scroll?p=${n - 1}&a=1`}>לפרשת {PARASHOT[n - 2].he}</Link> : <span />}
        {a && a < aliyotCount(n) ? <Link className={P} href={`/scroll?p=${n}&a=${a + 1}`}>לעלייה הבאה</Link> : n < 54 ? <Link className={P} href={`/scroll?p=${n + 1}&a=1`}>לפרשת {PARASHOT[n].he}</Link> : <span />}
      </nav>
      <p className="mt-10 max-w-3xl leading-relaxed text-muted">הנוסח והסימנים לפי ״מקרא על פי המסורה״. השורות והטורים מסודרים לפי המסך, ולכן הדף מתאים ללימוד ולהכנת הקריאה, ולא לכתיבת ספר או להגהה. שירת הים מוצגת כולה בשלושים שורות, והאזינו כולה בשישים ושבע. בחלק מהקהילות נוהגים לכתוב את האזינו בשבעים שורות.</p>
    </main>
  );
}
