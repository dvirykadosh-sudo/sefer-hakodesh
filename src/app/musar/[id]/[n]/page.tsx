import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Listen from "@/components/school/Listen";
import Done from "@/components/musar/Done";
import TopHead from "@/components/ui/TopHead";
import { softName } from "@/lib/puzzles";
import { COURSES, lesson } from "@/lib/musar";
type Props = { params: Promise<{ id: string; n: string }> };
export const revalidate = 604800;
export const generateStaticParams = () => [];
const get = async (p: Props["params"]) => { const { id, n } = await p, c = COURSES.find((x) => x.id === id), l = /^\d{1,2}$/.test(n) ? lesson(id, +n) : null; return c && l ? { c, l, n: +n } : null; };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const f = await get(params); if (!f) return { title: "הדף לא נמצא" }; const title = `${f.c.t}: ${f.l.t}`; return { title, description: f.c.d, openGraph: { title, description: f.c.d, images: [ogPage("/musar")] } }; }
const LINK = "inline-flex min-h-11 items-center text-accent underline underline-offset-4";
export default async function LessonPage({ params }: Props) {
  const f = await get(params); if (!f) notFound(); const { c, l, n } = f, long = l.text.join("").length > 9000;
  return <main className="mx-auto max-w-3xl px-4 py-8" data-lesson={`${c.id}-${n}`}><TopHead t={l.t} d={`${c.t}. ${c.unit} ${n} מתוך ${c.n}`} up={{ href: `/musar/${c.id}`, label: c.t }} />
    <Listen target="[data-lesson]" />
    {l.act && <p className="mt-6 border-s-4 border-gold ps-5 text-xl leading-relaxed"><b className="block text-gold">{c.unit === "שבוע" ? "התרגיל לשבוע" : "מעשה להיום"}</b>{l.act}</p>}
    {l.explain && <div className="mt-6 space-y-4 text-xl leading-relaxed">{l.explain.map((p) => <p key={p}>{p}</p>)}</div>}
    {l.text.length > 0 && (l.explain || long ? <details className="mt-6"><summary className="min-h-11 cursor-pointer text-xl text-accent">{l.explain ? "המקור" : "השער השלם. אפשר לחלק לימי השבוע"}</summary><div className="space-y-4 font-serif text-2xl leading-[1.95]">{l.text.map((t, i) => <p key={i}>{softName(t)}</p>)}</div></details> : <div className="mt-6 space-y-4 font-serif text-2xl leading-[1.95]">{l.text.map((t, i) => <p key={i}>{softName(t)}</p>)}</div>)}
    {l.q && <p className="mt-10 border-y border-line py-7 font-serif text-3xl font-bold leading-snug">{l.q}</p>}
    <div className="no-print mt-8 flex flex-wrap items-center gap-5"><Done id={c.id} n={n} unit={c.unit} />{l.href && <Link href={l.href} className={LINK}>לספר עצמו</Link>}</div>
    <nav aria-label="מעבר בין הקטעים" className="no-print mt-8 flex justify-between border-t border-line pt-4 text-lg">{n > 1 ? <Link href={`/musar/${c.id}/${n - 1}`} className={LINK}>הקודם</Link> : <span />}{n < c.n ? <Link href={`/musar/${c.id}/${n + 1}`} className={LINK}>הבא</Link> : <span />}</nav>
    <p className="mt-6 text-muted">{c.credit ? `הטקסט: ${c.credit}. ` : "הסיכום הוא שלנו, ואינו מחליף את הלימוד בספר. "}השאלות והתרגילים נכתבו באתר.</p></main>;
}
