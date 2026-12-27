import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ComicPanel from "@/components/school/Comic";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
import { COMICS } from "@/data/comics";
import { kitText } from "@/lib/kit-text";
import { cutFrom } from "@/lib/know-sets";
type P = { params: Promise<{ id: string }> };
export const generateStaticParams = () => COMICS.map((c) => ({ id: c.id }));
export const dynamicParams = false;
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params, m = COMICS.find((x) => x.id === id); return m ? { title: m.t, description: `${m.he}, בשש תמונות.`, openGraph: { title: m.t, images: [ogPage("/stories/comics")] } } : {}; }
export default async function Page({ params }: P) {
  const { id } = await params, i = COMICS.findIndex((x) => x.id === id), c = COMICS[i]; if (!c) notFound();
  const next = COMICS[(i + 1) % COMICS.length], say = (b?: string) => { if (!b) return null; const [r, w] = b.split("|"), s = kitText(r); return s && { t: cutFrom(s.v[0].t, w) ?? w, he: s.he }; };
  return <main className="mx-auto max-w-5xl px-4 py-8"><TopHead t={c.t} d={c.he} up={{ href: "/stories/comics", label: "סיפורים בתמונות" }} />
    <ol className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" data-comic>{c.p.map((p, n) => { const b = say(p.b); return <li key={n} className="break-inside-avoid"><ComicPanel p={p} id={`${c.id}-${n}`} />{b && <p className="mt-3 rounded-2xl border border-gold px-4 py-2 font-serif text-2xl"><span aria-hidden>״</span>{b.t}<span aria-hidden>״</span> <small className="font-sans text-base text-muted">{b.he}</small></p>}<p className="mt-2 text-xl leading-relaxed">{p.t}</p></li>; })}</ol>
    <p className="mt-10 font-serif text-2xl font-bold">לשיחה: {c.end}</p>
    <p className="no-print mt-6 flex flex-wrap items-center gap-3"><PrintButton label="הדפסה" /><Link href={`/study/${c.ref}`} className="btn btn-2">לפסוקים</Link><Link href={`/stories/comics/${next.id}`} className="btn btn-3">הסיפור הבא: {next.t}</Link></p>
    <p className="mt-6 text-muted">הסיפור מקוצר לילדים. הסיפור השלם כתוב בפסוקים.</p></main>;
}
