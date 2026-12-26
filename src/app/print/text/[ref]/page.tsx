import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { heRefFromUrl, parseUrlRef, studyHref } from "@/lib/refs";
import { getPageSegments } from "@/lib/sefaria";
import { softName } from "@/lib/puzzles";
import { stripHtml } from "@/lib/text-utils";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ k?: string; n?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = parseUrlRef((await params).ref);
  return { title: `הדפסה: ${p?.book ? heRefFromUrl(p.base) : "לימוד"}`, robots: { index: false } };
}
/** פרק להדפסה: באותיות גדולות, או כמגילה בעמודות שמדביקים זו לזו */
export default async function PrintText({ params, searchParams }: Props) {
  const p = parseUrlRef((await params).ref), sp = await searchParams;
  if (!p?.book) notFound();
  const he = heRefFromUrl(p.base), scroll = sp.k === "scroll", bare = sp.n === "0", seg = await getPageSegments(p.base).catch(() => []);
  const clean = (h: string) => { let s = stripHtml(h.replace(/<sup[\s\S]*?<\/sup>|<i class="footnote[\s\S]*?<\/i>/g, "")).replace(/[\u0591-\u05af]/g, "").replace(/\{[פס]\}/g, ""); if (scroll || bare) s = s.replace(/־/g, " ").replace(/[\u05b0-\u05c7]/g, ""); if (scroll) s = s.replace(/[׃:]/g, ""); return softName(s.replace(/\s+/g, " ").trim()); };
  const url = (k: string, n = "") => `/print/text/${p.base}?k=${k}${n}`;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8" id="ptext">
      <div className="no-print"><Breadcrumbs items={[{ href: "/print", label: "בית הדפוס" }, { label: he }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-6xl">{he}</h1>
        <div className="mt-6 flex flex-wrap gap-3"><Link href={url("large")} className="btn btn-2" aria-current={!scroll && !bare ? "page" : undefined}>אותיות גדולות</Link><Link href={url("large", "&n=0")} className="btn btn-2" aria-current={!scroll && bare ? "page" : undefined}>גדולות, בלי ניקוד</Link><Link href={url("scroll")} className="btn btn-2" aria-current={scroll ? "page" : undefined}>כמגילה</Link></div>
        <div className="mt-4 flex flex-wrap gap-3"><PrintButton label="הדפסה" primary /></div><p className="tch-note">{scroll ? "מדפיסים לרוחב, גוזרים את השוליים ומדביקים דף אחרי דף מימין לשמאל. הנוסח ללימוד בלבד, ואינו כשר לקריאה בציבור." : "אותיות בגודל 26 ורווח גדול בין השורות, לקריאה נוחה."}</p>
        <p><Link href={studyHref(p.base)} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">חזרה ללימוד</Link></p></div>
      {!seg.length ? <p role="alert" className="mt-8 text-xl">הטקסט לא נטען כרגע. רעננו את הדף בעוד רגע.</p> : scroll
        ? <article className="pscr" tabIndex={0} role="region" aria-label={`${he}, כמגילה`} data-ptext="scroll" lang="he"><div>{seg.map((s) => <span key={s.n}>{clean(s.html)} </span>)}</div></article>
        : <article className="plar" data-ptext="large"><h2>{he}</h2>{seg.map((s) => <p key={s.n}><b>{s.label}</b> {clean(s.html)}</p>)}</article>}
    </main>
  );
}
