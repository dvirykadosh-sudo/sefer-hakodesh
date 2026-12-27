import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import { CheckOne } from "@/components/school/Checklist";
import TopHead from "@/components/ui/TopHead";
import { KITS } from "@/data/kits";
import { kitText } from "@/lib/kit-text";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => KITS.map((k) => ({ id: k.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params, k = KITS.find((x) => x.id === id); return k ? { title: k.t, description: k.d, openGraph: { title: k.t, description: k.d, images: [ogPage("/kits")] } } : {}; }
export default async function Page({ params }: P) {
  const { id } = await params, k = KITS.find((x) => x.id === id);
  if (!k) notFound();
  return <main className="mx-auto max-w-4xl px-4 py-8" data-kit={k.id}><TopHead t={k.t} d={k.d} up={{ href: "/kits", label: "ערכות לקהילה" }} /><ul className="mt-6 list-disc space-y-1 ps-6 text-lg">{k.how.map((x) => <li key={x}>{x}</li>)}</ul><div className="mt-4"><PrintButton label="הדפסת החוברת" /></div>
    <nav aria-label="המפגשים" className="no-print mt-6 grid gap-x-8 sm:grid-cols-2">{k.l.map(([t], i) => <a key={t + i} href={`#m${i + 1}`} className="flex min-h-11 items-center gap-3 border-b border-line text-lg"><b className="text-gold">{i + 1}</b>{t}</a>)}</nav>
    {k.l.map(([t, ref, ask, take], i) => { const x = kitText(ref); return <section key={t + i} id={`m${i + 1}`} className="mt-12 break-inside-avoid scroll-mt-24"><h2 className="font-serif text-4xl font-bold"><span className="text-gold">{i + 1}. </span>{t}</h2>{x && <><p className="mt-4 font-serif text-2xl leading-loose">{x.v.map((v) => <span key={v.n}><small className="text-gold">{v.n} </small>{v.t} </span>)}</p><p><Link href={x.href} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{x.he}</Link></p></>}<p className="mt-2 text-xl"><b>לשאול: </b>{ask}</p><p className="mt-2 text-xl"><b>לקחת: </b>{take}</p><div className="no-print mt-2"><CheckOne id={`kit-${k.id}-${i + 1}`} label="העברנו" /></div></section>; })}</main>;
}
