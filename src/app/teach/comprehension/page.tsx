import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { SchoolHead } from "@/components/teach/Handmade";
import TopHead from "@/components/ui/TopHead";
import { alonEssay, essaysOf, parashot } from "@/lib/alon";
import { rng, shuffle } from "@/lib/puzzles";
export const dynamic = "force-dynamic";
const description = "מאמר קצר על הפרשה, ואחריו שאלות: רעיון מרכזי, סדר, אוצר מילים ודעה.";
export const metadata: Metadata = { title: "הבנת הנקרא", description, openGraph: { title: "הבנת הנקרא", description, images: [ogPage("/teach/comprehension")] } };
export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string; n?: string }> }) {
  const sp = await searchParams, all = parashot(), p = all.find((x) => x.id === sp.p) ?? all[0], n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0)), e = alonEssay(p.code, p.id, n, 150, 520), ps = e?.ps.filter((x) => !x.h) ?? [], r = rng(p.id + n);
  const titles = e ? shuffle([e.t, ...shuffle(essaysOf(p.code, p.id).map((x) => x.t).filter((t) => t !== e.t), r).slice(0, 3)], r) : [], order = shuffle(ps.slice(0, 4).map((x, i) => ({ n: i + 1, t: x.x.split(" ").slice(0, 8).join(" ") + "…" })), r), words = [...new Set(ps.flatMap((x) => x.x.split(/[^א-ת]+/)).filter((w) => w.length > 5))], pick = shuffle(words, r).slice(0, 5), sec = "mt-6 break-inside-avoid font-serif text-2xl font-bold";
  return <main className="mx-auto max-w-4xl px-4 py-8" id="teach"><div className="no-print"><TopHead t="הבנת הנקרא" d={description} up={{ href: "/teach", label: "למורים" }} /><form className="mt-6 flex flex-wrap items-end gap-3"><label className="text-lg">פרשה<select key={p.id} name="p" defaultValue={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{all.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="btn btn-1">הצגה</button><Link href={`?p=${p.id}&n=${n + 1}`} scroll={false} className="btn btn-2">מאמר אחר</Link><PrintButton label="הדפסה" /></form></div>
    {!e ? <p className="mt-8 text-xl">לא נמצא מאמר באורך שמתאים. נסו פרשה אחרת.</p> : <article className="mt-8 text-lg leading-loose" data-comprehension><SchoolHead /><p>שם: ____________________ &nbsp; פרשת {p.he}</p><div className="font-serif text-xl leading-loose">{e.ps.map((x, i) => (x.h ? <h3 key={i} className="mt-3 font-bold">{x.x}</h3> : <p key={i} className="mt-2">{x.x}</p>))}</div>
      <h3 className={sec}>1. איזו כותרת מתאימה למאמר?</h3><ul>{titles.map((t) => <li key={t}>◯ {t}</li>)}</ul>{order.length > 2 && <><h3 className={sec}>2. סדרו את הפסקאות</h3><ul>{order.map((x) => <li key={x.n}>[&nbsp;&nbsp;&nbsp;] {x.t}</li>)}</ul></>}<h3 className={sec}>3. מצאו במאמר והסבירו</h3><p>{pick.join(" · ")}</p><h3 className={sec}>4. כתבו</h3><ol className="list-decimal ps-6"><li>מה השאלה שהמאמר מתחיל ממנה?</li><li>העתיקו את המשפט שהכי חשוב לדעתכם. למה בחרתם בו?</li><li>האם אתם מסכימים עם הסיום? תנו דוגמה מן החיים.</li></ol><section className="mt-8 break-before-page border-t border-line pt-4"><h3 className="font-serif text-xl font-bold">למורה</h3><p>הכותרת: {e.t}.{order.length > 2 && ` סדר הפסקאות מלמעלה למטה: ${order.map((x) => x.n).join(", ")}.`} <Link href={e.href} className="no-print text-accent underline">המאמר באתר</Link></p></section></article>}</main>;
}
