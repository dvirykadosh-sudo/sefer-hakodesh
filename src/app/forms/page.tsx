import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { FORMS } from "@/data/forms";

const description = "יומנים, רשימות ודפי עבודה: ממלאים על המסך או מדפיסים. מה שנכתב נשאר במכשיר.";
export const metadata: Metadata = { title: "דפים למילוי", description, openGraph: { title: "דפים למילוי", description, images: [ogPage("/forms")] } };
export default function FormsPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageScene name="desk" />
      <Breadcrumbs items={[{ label: "דפים למילוי" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">דפים למילוי</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
      {[...new Set(FORMS.map((f) => f.g))].map((g) => <section key={g} className="mt-12"><h2 className="font-serif text-3xl font-bold">{g}</h2>
        <ul className="mt-2 grid gap-x-10 sm:grid-cols-2">{FORMS.filter((f) => f.g === g).map((f) => <li key={f.id} className="border-b border-line"><Link href={`/forms/${f.id}`} className="block py-4 hover:text-accent"><b className="font-serif text-2xl">{f.t}</b><span className="mt-1 block text-muted">{f.d}</span></Link></li>)}</ul></section>)}
    </main>
  );
}
