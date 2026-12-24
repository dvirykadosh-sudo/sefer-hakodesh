import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { gateSvg } from "@/data/gate-art";
import { getGate } from "@/lib/gates";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "melachot" }, { id: "mishkan" }];
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGate((await params).id);
  return g ? { title: `דפי צביעה: ${g.t}`, description: `ציורים לצביעה ולהדפסה: ${g.t}.` } : {};
}

export default async function ColorPage({ params }: Props) {
  const g = getGate((await params).id);
  if (!g) notFound();
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" data-color>
      <div className="no-print"><Breadcrumbs items={[{ href: "/gates", label: "שערי לימוד" }, { href: `/gates/${g.id}`, label: g.t }, { label: "דפי צביעה" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold">דפי צביעה: {g.t}</h1>
      <div className="no-print mt-5"><PrintButton label="הדפסה" primary /></div>
      {g.parts.map((p) => { const l = p.items.filter((it) => gateSvg(it.t)); return l.length > 0 && <section key={p.h} className="mt-10"><h2 className="font-serif text-3xl font-bold">{p.h}</h2><ul className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 print:grid-cols-3">{l.map((it) => <li key={it.t} className="gate-art break-inside-avoid text-center"><div dangerouslySetInnerHTML={{ __html: gateSvg(it.t, true) }} /><b className="font-serif text-xl">{it.t}</b></li>)}</ul></section>; })}
    </main>
  );
}
