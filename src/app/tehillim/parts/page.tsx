import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { PSALM_PARTS } from "@/data/psalm-parts";
import { hebNumeral } from "@/lib/story-labels";
import { psalm } from "@/lib/tanakh-sets";
const description = "מה יש בכל מזמור ואיך הוא בנוי: כל 150 המזמורים מחולקים לחלקים, עם כותרת קצרה לכל חלק.";
export const metadata: Metadata = { title: "מבנה המזמורים", description, openGraph: { title: "מבנה המזמורים", description, images: [ogPage("/tehillim/parts")] } };
const BOOKS = [[1, 41], [42, 72], [73, 89], [90, 106], [107, 150]];
type Props = { searchParams: Promise<{ n?: string }> };
export default async function PartsPage({ searchParams }: Props) {
  const n = Number((await searchParams).n), p = Number.isInteger(n) && n >= 1 && n <= 150 ? psalm(n) : null, range = (a: number, b: number) => (a === b ? hebNumeral(a) : `${hebNumeral(a)} עד ${hebNumeral(b)}`);
  if (p) { const parts = PSALM_PARTS[n - 1], all = p.verses.length; return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <TopHead t={`מזמור ${hebNumeral(n)}`} d="המזמור מחולק לחלקיו. אורך הפס לפי מספר הפסוקים." up={{ href: "/tehillim/parts", label: "מבנה המזמורים" }} />
      <ol className="mt-8 flex h-24 gap-1" aria-label="תרשים המזמור" data-psalm-map>{parts.map((x, i) => <li key={i} style={{ flexGrow: x.to - x.from + 1, flexBasis: 0 }} className="min-w-0"><a href={`#c${i}`} title={x.t} aria-label={`${hebNumeral(i + 1)}: ${x.t}`} className="grid h-full place-items-center rounded bg-accent font-serif text-lg font-bold text-bg" style={{ opacity: 1 - (i % 2) * 0.22 }}>{(x.to - x.from + 1) / all > 0.06 ? hebNumeral(i + 1) : ""}</a></li>)}</ol>
      {parts.map((x, i) => <section key={i} id={`c${i}`} className="mt-10 scroll-mt-20"><h2 className="font-serif text-3xl font-bold">{x.t}</h2><p className="mt-3 font-serif text-[1.6rem] leading-[2]">{p.verses.slice(x.from - 1, x.to).map((v) => <span key={v.n}><small className="me-1 text-base text-muted">{hebNumeral(v.n)}</small>{v.t} </span>)}</p></section>)}
      <nav aria-label="מזמורים סמוכים" className="no-print mt-12 flex justify-between border-t border-line pt-4 text-lg">{n > 1 ? <Link className="inline-flex min-h-11 items-center text-accent" href={`?n=${n - 1}`}>מזמור {hebNumeral(n - 1)}</Link> : <span />}<Link className="inline-flex min-h-11 items-center text-accent" href={`/study/Psalms.${n}`}>עם המפרשים</Link>{n < 150 ? <Link className="inline-flex min-h-11 items-center text-accent" href={`?n=${n + 1}`}>מזמור {hebNumeral(n + 1)}</Link> : <span />}</nav>
    </main>); }
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead t="מבנה המזמורים" d={description} scene="harp" up={{ href: "/tehillim", label: "תהילים" }} />
      {BOOKS.map(([a, b], i) => <section key={a} className="mt-12"><h2 className="font-serif text-4xl font-bold">ספר {["ראשון", "שני", "שלישי", "רביעי", "חמישי"][i]}</h2>
        <ul className="mt-3 grid gap-x-12 sm:grid-cols-2">{PSALM_PARTS.slice(a - 1, b).map((l, k) => <li key={k} className="border-b border-line"><Link href={`?n=${a + k}`} className="flex gap-4 py-4 hover:text-accent"><span className="w-12 shrink-0 font-serif text-2xl font-bold">{hebNumeral(a + k)}</span><span className="min-w-0 text-lg">{a + k === 119 ? "שמונה פסוקים לכל אות, מאל״ף עד תי״ו" : l.map((x) => <span key={x.from} className="block"><small className="me-2 text-base text-muted">{range(x.from, x.to)}</small>{x.t}</span>)}</span></Link></li>)}</ul></section>)}
      <p className="mt-8 max-w-2xl leading-relaxed text-muted">החלוקה והכותרות נכתבו כאן לפי תוכן הפסוקים, כדי לעזור לקריאה. המפרשים מחלקים לפעמים אחרת.</p>
    </main>
  );
}
