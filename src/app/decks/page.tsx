import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import TopHead from "@/components/ui/TopHead";
import { DECKS } from "@/data/decks";

const description = "שולפים קלף על המסך, או מדפיסים וגוזרים: חסד, שאלות לשולחן, משחקים וכיתה.";
export const metadata: Metadata = { title: "חפיסות קלפים", description, openGraph: { title: "חפיסות קלפים", description, images: [ogPage("/decks")] } };
export default function DecksPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <TopHead t="חפיסות קלפים" d={description} scene="library-shelf" />
      <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{DECKS.map((d) => <li key={d.id}><Link href={`/decks/${d.id}`} className="dk-link press"><span aria-hidden className="dk-pile"><i /><i /><i>{d.cards[0].h}</i></span><b className="mt-4 block font-serif text-3xl">{d.t}</b><span className="mt-1 block text-lg text-muted">{d.d}</span></Link></li>)}</ul>
    </main>
  );
}
