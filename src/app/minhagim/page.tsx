import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { MINHAGIM } from "@/data/minhagim";
import { seifText } from "@/lib/shulchan-local";
import { hebNumeral } from "@/lib/story-labels";
const description = "איפה נוהגות העדות אחרת, ומה המקור: דברי מרן מול הגהת הרמ״א, מילה במילה.";
export const metadata: Metadata = { title: "מנהגי עדות והמקור שלהם", description, openGraph: { title: "מנהגי עדות והמקור שלהם", description, images: [ogPage("/minhagim")] } };
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default function MinhagimPage() {
  const areas = [...new Set(MINHAGIM.map((m) => m[0]))];
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t="מנהגי עדות והמקור שלהם" d={description} scene="two-ways" />
    <nav aria-label="תחומים" className="no-print mt-6 flex flex-wrap gap-x-6">{areas.map((a, i) => <a key={a} href={`#a${i}`} className={LINK}>{a}</a>)}</nav>
    {areas.map((a, i) => <section key={a} id={`a${i}`} className="mt-12 scroll-mt-20"><h2 className="border-b border-line pb-2 text-xl text-gold">{a}</h2>{MINHAGIM.filter((m) => m[0] === a).map(([, t, s, k, n, f]) => { const x = seifText(n, f)!; return <article key={t} className="border-b border-line py-7" data-minhag><h3 className="font-serif text-3xl font-bold">{t}</h3><dl className="mt-3 grid gap-x-12 gap-y-4 text-lg leading-relaxed md:grid-cols-2"><div><dt className="font-bold">ספרדים ועדות המזרח</dt><dd>{s}</dd></div><div><dt className="font-bold">אשכנזים</dt><dd>{k}</dd></div></dl>
      <details className="mt-2"><summary className="min-h-11 cursor-pointer py-2 text-lg text-accent">המקור: אורח חיים, סימן {hebNumeral(n)}, סעיף {hebNumeral(f)}</summary><p className="font-serif text-xl leading-loose">{x.bits.map((b, j) => b.rema ? <span key={j} className="border-b border-gold/60"> {b.t} </span> : <span key={j}>{b.t} </span>)}</p><p className="text-muted">דברי הרמ״א מסומנים בקו. <Link href={`/shulchan-arukh/rema/${n}#s${f}`} className={LINK}>הסימן כולו</Link></p></details></article>; })}</section>)}
    <p className="mt-8 max-w-2xl text-lg leading-relaxed">תימן, מרוקו, תוניס, פרס, איטליה וקהילות החסידים: לכל אחת מנהגים משלה, ולפעמים הם שונים מהכתוב כאן. הדף מסביר מאיפה בא ההבדל, ואינו פוסק. כל אחד נוהג כבית אביו וכרבו.</p></main>;
}
