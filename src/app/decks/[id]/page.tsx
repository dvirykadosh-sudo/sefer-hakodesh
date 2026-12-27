import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DeckPlay from "@/components/play/DeckPlay";
import TopHead from "@/components/ui/TopHead";
import { DECKS } from "@/data/decks";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => DECKS.map((d) => ({ id: d.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params, d = DECKS.find((x) => x.id === id);
  return d ? { title: d.t, description: d.d, openGraph: { title: d.t, description: d.d, images: [ogPage("/decks")] } } : {};
}
export default async function DeckPage({ params }: P) {
  const { id } = await params, d = DECKS.find((x) => x.id === id);
  if (!d) notFound();
  return <main className="mx-auto max-w-4xl px-4 py-8"><TopHead t={d.t} d={`${d.d} ${d.how}`} up={{ href: "/decks", label: "חפיסות קלפים" }} /><DeckPlay key={d.id} deck={d} /></main>;
}
