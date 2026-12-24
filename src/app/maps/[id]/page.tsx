import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MapView from "@/components/school/MapView";
import { ALL_MAPS, getMap } from "@/lib/maps";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ALL_MAPS.map((m) => ({ id: m.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = getMap((await params).id);
  return m ? { title: `מפה: ${m.t}`, description: m.x, openGraph: { title: `מפה: ${m.t}`, description: m.x } } : {};
}
const refHe = (u: string) => { const [b, c, v] = u.split("."); return `${heRefFromUrl(`${b}.${c}`)}, ${toHebrewNumeral(Number(v))}`; };

export default async function MapPage({ params }: Props) {
  const m = getMap((await params).id);
  if (!m) notFound();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8" data-map={m.id}>
      <div className="no-print"><Breadcrumbs items={[{ href: "/maps", label: "מפות התנ״ך" }, { label: m.t }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-6xl">{m.t}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{m.x}</p>
      <MapView m={m} />
      {m.f === "r" && m.way && <><h2 className="mt-10 font-serif text-3xl font-bold">התחנות בארץ ישראל</h2><MapView m={m} f="z" /></>}
      <h2 className="mt-10 font-serif text-3xl font-bold">{m.way ? "התחנות לפי הסדר" : "המקומות"}</h2>
      <ol className="mt-2">{m.p.map((p, i) => <li key={i} id={`p${i + 1}`} className="scroll-mt-24 break-inside-avoid border-b border-line py-4 target:bg-accent-soft"><h3 className="font-serif text-2xl font-bold">{i + 1}. {p.n}</h3><p className="mt-1 text-lg">{p.x}</p><Link href={`/study/${p.u}`} prefetch={false} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{refHe(p.u)}</Link></li>)}</ol>
      <div className="no-print mt-8 flex flex-wrap items-center gap-6"><PrintButton label="הדפסה לכיתה" /><Link href="/maps" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">כל המפות</Link></div>
    </main>
  );
}
