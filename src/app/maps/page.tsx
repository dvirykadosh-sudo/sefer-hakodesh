import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { ALL_MAPS } from "@/lib/maps";

const description = "מפות ללימוד התנ״ך: מסעות האבות, יציאת מצרים, נחלות השבטים, דוד, אליהו והגלות. לכל מקום יש פסוק.";
export const metadata: Metadata = { title: "מפות התנ״ך", description, openGraph: { title: "מפות התנ״ך", description } };

export default function MapsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PageScene name="land" y="40%" />
      <Breadcrumbs items={[{ label: "מפות התנ״ך" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מפות התנ״ך</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
      <ul className="mt-8" data-maps>{ALL_MAPS.map((m) => <li key={m.id} className="border-b border-line"><Link href={`/maps/${m.id}`} className="block py-5 hover:text-accent"><h2 className="font-serif text-2xl font-bold">{m.t}</h2><p className="mt-1 text-lg text-muted">{m.x}</p></Link></li>)}</ul>
      <p className="mt-8"><Link href="/gates/places" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">מקומות בתנ״ך והסיפור שלהם</Link></p>
    </main>
  );
}
