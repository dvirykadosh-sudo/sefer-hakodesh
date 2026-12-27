import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import { SchoolHead } from "@/components/teach/Handmade";
import TopHead from "@/components/ui/TopHead";
import { dafExam } from "@/lib/daf-exam";
import { rng, shuffle } from "@/lib/puzzles";
import { heRefFromUrl, parseHebrewRef, parseUrlRef } from "@/lib/refs";
import { getPageSegments } from "@/lib/sefaria";
export const dynamic = "force-dynamic";
const description = "כותבים דף, ומקבלים מבחן מוכן: השלמה, מי אמר, סדר הסוגיה ומונחים.";
export const metadata: Metadata = { title: "מבחן מדף גמרא", description, openGraph: { title: "מבחן מדף גמרא", description, images: [ogPage("/teach/daf")] } };
export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string; n?: string }> }) {
  const sp = await searchParams, d = String(sp.d ?? "").slice(0, 60).trim(), n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0)), ref = !d ? "Berakhot.2a" : /^[A-Za-z_]+\.\d+[ab]$/.test(d) && parseUrlRef(d) ? d : (parseHebrewRef(d)?.urlRef ?? "").split(".").slice(0, 2).join("."), talmud = /\.\d+[ab]$/.test(ref);
  let e: ReturnType<typeof dafExam> | null = null, err = "";
  if (!talmud) err = "לא זיהינו דף גמרא. כתבו למשל: ברכות ב, בבא מציעא כא ע״ב."; else try { e = dafExam((await getPageSegments(ref)).map((s) => s.html), `${ref}${n}`); } catch { err = "הדף לא נטען כרגע. נסו שוב בעוד רגע."; }
  const sec = "mt-7 break-inside-avoid font-serif text-2xl font-bold";
  return <main className="mx-auto max-w-4xl px-4 py-8" id="teach"><div className="no-print"><TopHead t="מבחן מדף גמרא" d={description} up={{ href: "/teach", label: "למורים" }} /><form className="mt-6 flex flex-wrap items-end gap-3"><label className="text-lg">הדף<input key={ref} name="d" defaultValue={d || "ברכות ב ע״א"} maxLength={60} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3" /></label><button className="btn btn-1">הכנת מבחן</button>{e && <Link href={`/teach/daf?d=${encodeURIComponent(ref)}&n=${n + 1}`} scroll={false} className="btn btn-2">שאלות אחרות</Link>}{e && <PrintButton label="הדפסה" />}</form></div>
    {err ? <p role="alert" className="mt-8 text-xl">{err}</p> : e && <article className="mt-8 text-lg leading-loose" data-daf-exam><SchoolHead /><h2 className="font-serif text-4xl font-bold">מבחן: {heRefFromUrl(ref)}</h2><p>שם: ____________________ &nbsp; תאריך: ______________</p>
      <h3 className={sec}>א. השלימו את המילה החסרה</h3><p>המחסן: {shuffle(e.cloze.map((x) => x.a), rng(ref)).join(" · ")}</p><ol className="list-decimal ps-6">{e.cloze.map((x) => <li key={x.t}>{x.t}</li>)}</ol>
      {e.who.length > 0 && <><h3 className={sec}>ב. מי אמר?</h3><ol className="list-decimal ps-6">{e.who.map((x) => <li key={x.t}>״{x.t}״ <span>____________________</span></li>)}</ol></>}
      <h3 className={sec}>ג. סדרו לפי הסדר שבדף</h3><ul>{e.order.map((x) => <li key={x.n}>[&nbsp;&nbsp;&nbsp;] {x.t}</li>)}</ul>
      {e.terms.length > 0 && <><h3 className={sec}>ד. מה פירוש המונח בסוגיה?</h3><ol className="list-decimal ps-6">{e.terms.map((x) => <li key={x.w}><b>{x.w}</b>: ______________________________</li>)}</ol></>}
      <h3 className={sec}>ה. במילים שלכם</h3><ol className="list-decimal ps-6"><li>מהי השאלה המרכזית בדף?</li><li>הביאו ראיה אחת, ומה דחו או קיבלו ממנה.</li><li>איזה מקרה מהחיים שלכם דומה?</li></ol>
      <section className="mt-10 break-before-page border-t border-line pt-5"><h3 className="font-serif text-2xl font-bold">דף תשובות למורה</h3><p>א: {e.cloze.map((x, i) => `${i + 1}. ${x.a}`).join("; ")}</p>{e.who.length > 0 && <p>ב: {e.who.map((x, i) => `${i + 1}. ${x.a}`).join("; ")}</p>}<p>ג: {e.order.map((x) => x.n).join(", ")}</p>{e.terms.length > 0 && <p>ד: {e.terms.map((x) => `${x.w}: ${x.x}`).join("; ")}</p>}<p className="text-muted">השאלות נבנו מן הטקסט אוטומטית. כדאי לעבור עליהן לפני שמחלקים.</p></section></article>}</main>;
}
