import { ogPage } from "@/lib/og";
import PageScene, { PRAYER_SCENE, SCENE_Y } from "@/components/ui/PageScene";
import type { Metadata } from "next";
import RecordBox from "@/components/school/RecordBox";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PrayerPart from "@/components/siddur/PrayerPart";
import SiddurReader from "@/components/siddur/SiddurReader";
import { bare, getService, getSiddur, segments } from "@/lib/siddur";
import { splitLong } from "@/lib/text-utils";

type Props = { params: Promise<{ service: string }> };
export const generateStaticParams = () => getSiddur().groups.map((g) => ({ service: g.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getService((await params).service);
  return g ? { openGraph: { images: [ogPage("/siddur")] }, title: `${g.he}, סידור עדות המזרח`, description: `${g.he} בנוסח עדות המזרח, מנוקד, עם סימון התוספות של היום.` } : {};
}

export default async function ServicePage({ params }: Props) {
  const g = getService((await params).service);
  if (!g) notFound();
  const all = getSiddur().groups;
  const at = all.indexOf(g);
  let b = 0;
  let omer = 0;
  const isOmer = g.id === "counting-of-the-omer";
  const parts = g.parts.map((p) => {
    const start = b++;
    const segs = segments(p).filter((s, i) => !(i < 3 && s.kind === "title" && (i === 0 || bare(s.html) === bare(p.he))));
    return { p, start, segs: segs.flatMap((s) => (s.kind === "text" ? splitLong(s.html).map((html) => ({ ...s, html })) : [s])).map((s) => {
      if (isOmer && s.kind === "ins" && /(ניסן|אייר|סיון|סיוון)/.test(s.html)) omer++;
      return { ...s, b: b++, omer: isOmer && omer ? omer : undefined };
    }) };
  });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {PRAYER_SCENE[g.id] && <PageScene name={PRAYER_SCENE[g.id]} y={g.id === "havdalah" ? "14%" : SCENE_Y[PRAYER_SCENE[g.id]] ?? "60%"} />}
      <div data-crumbs><Breadcrumbs items={[{ href: "/siddur", label: "סידור עדות המזרח" }, { label: g.he }]} /></div>
      <h1 className="text-center font-serif text-6xl font-bold sm:text-7xl">{g.he}</h1>
      <SiddurReader id={g.id} he={g.he} parts={parts.map(({ p, start }) => ({ id: p.id, he: p.he, b: start }))} prev={all[at - 1] && { href: `/siddur/${all[at - 1].id}`, he: all[at - 1].he }} next={all[at + 1] && { href: `/siddur/${all[at + 1].id}`, he: all[at + 1].he }}>
        {parts.map(({ p, start, segs }) => <PrayerPart key={p.id} id={p.id} he={p.he} start={start} segs={segs} />)}
      </SiddurReader>
      <div className="sd-outside no-print"><RecordBox id={`siddur:${g.id}`} title="תרגול קריאה בסידור" text="הקליטו ביום חול קטע מהתפילה כדי לתרגל קריאה מדויקת." /></div>
      <nav aria-label="תפילות סמוכות" className="sd-outside no-print mt-20 flex justify-between gap-4 border-t border-line pt-6 font-serif text-xl font-bold">
        {all[at - 1] ? <Link href={`/siddur/${all[at - 1].id}`} className="py-2 hover:text-accent">→ {all[at - 1].he}</Link> : <span />}
        {all[at + 1] ? <Link href={`/siddur/${all[at + 1].id}`} className="py-2 hover:text-accent">{all[at + 1].he} ←</Link> : <span />}
      </nav>
      <p className="sd-outside mt-8 text-center text-sm text-muted">הנוסח: מהדורת Shaliehsaboo, מתוך Sefaria, ברישיון CC0. סימון התוספות לפי היום נעשה בחישוב, ובכל ספק שואלים רב. יש בדף שמות קדושים: דף מודפס טעון גניזה.</p>
    </main>
  );
}
