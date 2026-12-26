import { ogPage } from "@/lib/og";
import Verified from "@/components/kit/Verified";
import Terms from "@/components/kit/Terms";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Listen from "@/components/school/Listen";
import MeasureTool from "@/components/school/MeasureTool";
import PickQuiz from "@/components/school/PickQuiz";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { gateSvg } from "@/data/gate-art";
import PageScene from "@/components/ui/PageScene";
import { gateScene } from "@/data/scenes-list";
import { GATES, gateGroups, getGate, groupOf, itemHref, itemRef } from "@/lib/gates";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => GATES.map((g) => ({ id: g.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGate((await params).id);
  return g ? { title: g.t, description: g.intro, openGraph: { title: g.t, description: g.intro, images: [ogPage("/gates")] } } : {};
}

export default async function GatePage({ params }: Props) {
  const g = getGate((await params).id);
  if (!g) notFound();
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" data-gate={g.id}>
      <div className="no-print"><Breadcrumbs items={[{ href: "/gates", label: "שערי לימוד" }, { label: g.t }]} /></div>
      <PageScene name={gateScene(g.id, groupOf(g))} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">{g.t}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{g.intro}</p>
      {g.rab && <p className="mt-4 max-w-2xl border-s-4 border-gold ps-4 text-lg" data-gate-rab>הדברים כאן ללימוד. לפני מעשה שואלים רב שמכיר את המנהג ואת המקרה.</p>}
      <Listen target={`[data-gate="${g.id}"]`} />
      {g.src && <p className="mt-4"><Link href={studyHref(g.src)} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">המקור: {heRefFromUrl(g.src)}</Link></p>}
      {(g.id === "melachot" || g.id === "mishkan") && <p className="no-print mt-2"><Link href={`/gates/${g.id}/color`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">הציורים כדפי צביעה להדפסה</Link></p>}
      {g.id === "places" && <p className="no-print mt-2"><Link href="/maps" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">מפות התנ״ך</Link></p>}
      {g.id === "measures" && <MeasureTool />}
      <nav aria-label="חלקי השער" className="no-print mt-8 flex flex-wrap gap-x-6">
        {g.parts.map((p, i) => <a key={p.h} href={`#g${i}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">{p.h}</a>)}
      </nav>
      {g.parts.map((p, i) => (
        <section key={p.h} id={`g${i}`} className="mt-14 scroll-mt-24" aria-labelledby={`gh${i}`}>
          <h2 id={`gh${i}`} className="font-serif text-3xl font-bold sm:text-4xl">{p.h}</h2>
          <ul className="mt-2">
            {p.items.map((it, j) => (
              <li key={it.t} id={`g${i}-${j}`} className="scroll-mt-24 flow-root break-inside-avoid border-b border-line py-7">
                {(g.id === "melachot" || g.id === "mishkan") && gateSvg(it.t) && <div className="gate-art float-end mb-2 ms-5 w-28 sm:w-40"><div dangerouslySetInnerHTML={{ __html: gateSvg(it.t) }} /></div>}
                <h3 className="font-serif text-2xl font-bold">{it.t}</h3>
                {it.v && <><blockquote className="text-source mt-2 text-2xl">{it.v}</blockquote><Verified /></>}
                <p className="mt-2 text-lg leading-relaxed"><Terms>{it.x}</Terms></p>
                {it.b && <Link href={itemHref(it)} className="mt-1 inline-flex min-h-11 items-center text-accent underline underline-offset-4">{itemRef(it)}</Link>}
                {it.r && <Link href={studyHref(it.r)} className="mt-1 inline-flex min-h-11 items-center text-accent underline underline-offset-4">{heRefFromUrl(it.r)}</Link>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {g.parts.flatMap((p) => p.items).length > 5 && <PickQuiz title="בוחן הבנה" ask="מה הכותרת שמתאימה להסבר?" pairs={g.parts.flatMap((p) => p.items.map((it) => ({ q: it.x, a: it.t })))} />}
      <nav className="no-print mt-14" aria-label="שערים קרובים"><h2 className="font-serif text-2xl font-bold">עוד בנושא {groupOf(g)}</h2><ul className="mt-2 flex flex-wrap gap-x-6">{(gateGroups().find(([k]) => k === groupOf(g))?.[1] ?? []).filter((x) => x.id !== g.id).slice(0, 8).map((x) => <li key={x.id}><Link href={`/gates/${x.id}`} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{x.t}</Link></li>)}</ul></nav>
      <div className="no-print mt-12"><PrintButton label="הדפסת השער" /></div>
    </main>
  );
}
