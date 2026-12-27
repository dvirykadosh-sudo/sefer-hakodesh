import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FormSheet from "@/components/tools/FormSheet";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { FORMS } from "@/data/forms";
import { softName } from "@/lib/puzzles";
import { cardVerse } from "@/lib/tanakh-sets";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => FORMS.map((f) => ({ id: f.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params, f = FORMS.find((x) => x.id === id);
  return f ? { title: f.t, description: f.d, openGraph: { title: f.t, description: f.d, images: [ogPage("/forms")] } } : {};
}
export default async function FormPage({ params }: P) {
  const { id } = await params, f = FORMS.find((x) => x.id === id);
  if (!f) notFound();
  const v = f.journal?.verse && cardVerse(f.journal.verse);
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/forms", label: "דפים למילוי" }, { label: f.t }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-6xl">{f.t}</h1>
      <p className="mt-3 text-lg text-muted">{f.d}</p>
      {v && <p className="mt-6 border-s-4 border-gold ps-4 font-serif text-2xl leading-loose">{softName(v.verses[0].t)} <span className="font-sans text-base text-muted">{v.he}</span></p>}
      <FormSheet key={f.id} def={f} />
    </main>
  );
}
