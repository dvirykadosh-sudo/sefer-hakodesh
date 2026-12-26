import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { align, type Word } from "@/lib/parallels";
import { parseHebrewRef } from "@/lib/refs";
import { localBook, verseRef } from "@/lib/tanakh-local";

const description = "כותבים שני מקומות בתנ״ך ורואים מילה מול מילה מה שווה ומה שונה.";
export const metadata: Metadata = { title: "השוואת שני פסוקים", description, openGraph: { title: "השוואת שני פסוקים", description, images: [ogPage("/verse-diff")] } };
type Spot = [string, number, number, number, number];
function spot(q: string): Spot | null {
  const r = parseHebrewRef(q), [, c, v] = (r?.urlRef ?? "").split(".").map(Number);
  return r?.book.corpus === "TANAKH" && c && v && localBook(r.book.en)?.[c - 1]?.[v - 1] ? [r.book.en, c, v, c, v] : null;
}
const Words = ({ w }: { w: Word[] }) => <>{w.map(([t, d], i) => <span key={i}>{d === 2 ? <mark className="par-diff">{t}</mark> : d === 1 ? <span className="par-spell">{t}</span> : t}{t.endsWith("־") ? "" : " "}</span>)}</>;
const EX: [string, string, string][] = [["זכור ושמור", "שמות כ ח", "דברים ה יב"], ["שירת דוד", "שמואל ב כב ג", "תהילים יח ג"], ["חזון אחרית הימים", "ישעיהו ב ד", "מיכה ד ג"]];
export default async function VerseDiffPage({ searchParams }: { searchParams: Promise<{ a?: string | string[]; b?: string | string[] }> }) {
  const sp = await searchParams, s = (x: unknown) => (typeof x === "string" ? x.trim().slice(0, 80) : ""), qa = s(sp.a), qb = s(sp.b), A = qa ? spot(qa) : null, B = qb ? spot(qb) : null;
  const rows = A && B ? align({ id: "", he: "", note: "", a: A, b: B }).rows : [], F = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-surface px-3 text-lg", he = ([b, c, v]: Spot) => `${b.replace(/ /g, "_")}.${c}.${v}`;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/parallels", label: "סיפורים מקבילים" }, { label: "השוואת שני פסוקים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">השוואת שני פסוקים</h1>
      <form className="mt-8 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"><label className="text-lg">פסוק ראשון<input name="a" defaultValue={qa} placeholder="שמות כ ח" required maxLength={80} className={F} /></label><label className="text-lg">פסוק שני<input name="b" defaultValue={qb} placeholder="דברים ה יב" required maxLength={80} className={F} /></label><button className="press min-h-12 rounded-lg bg-accent px-8 text-lg font-bold text-bg">השוואה</button></form>
      <p className="mt-4 flex flex-wrap gap-x-6">{EX.map(([t, a, b]) => <Link key={t} href={`/verse-diff?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{t}</Link>)}</p>
      {(qa || qb) && (!A || !B) && <p role="alert" className="mt-8 text-xl">לא זיהינו את {!A ? `״${qa}״` : `״${qb}״`}. כתבו ספר, פרק ופסוק, למשל: בראשית א א.</p>}
      {A && B && <section className="mt-10" aria-label="ההשוואה" data-verse-diff>
        {rows.length > 1 && <p className="mb-4 text-lg">אין בין הפסוקים מספיק מילים משותפות להשוואה מילה במילה.</p>}
        <div className="grid gap-6 md:grid-cols-2">{[A, B].map((x, i) => { const w = rows.map((r) => (i ? r.b : r.a)?.words).find(Boolean); return <article key={i} className="rounded-xl border border-line bg-surface p-6"><h2 className="text-lg text-muted"><Link href={`/study/${he(x)}`} className="underline underline-offset-4">{verseRef(he(x))}</Link></h2><p className="mt-3 font-serif text-3xl leading-[2]">{w && <Words w={w} />}</p></article>; })}</div>
        <p className="mt-5 flex flex-wrap gap-x-6"><span><mark className="par-diff">מילה שונה</mark></span><span><span className="par-spell">אותה מילה, כתיב אחר</span></span></p></section>}
    </main>
  );
}
