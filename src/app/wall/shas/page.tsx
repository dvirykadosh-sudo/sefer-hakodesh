import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import ShasWall from "@/components/play/ShasWall";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { bookUnits, bookUrlTitle, booksByCorpus } from "@/lib/catalog";
const description = "אבן לכל מסכת בתלמוד הבבלי. הזהב עולה בה ככל שלומדים עוד עמודים.";
export const metadata: Metadata = { title: "חומת הש״ס", description, openGraph: { title: "חומת הש״ס", description, images: [ogPage("/wall/shas")] } };
export default function ShasPage() {
  const list = booksByCorpus("BAVLI").map((b) => { const u = bookUnits(b); return { en: bookUrlTitle(b), he: b.he, n: u.length, seder: b.group, first: `/study/${u[0]}` }; });
  return <main className="mx-auto max-w-6xl px-4 py-8"><PageScene name="beit-midrash" y="60%" /><Breadcrumbs items={[{ href: "/wall", label: "חומת התנ״ך" }, { label: "חומת הש״ס" }]} /><h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">חומת הש״ס</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">רוחב האבן הוא אורך המסכת. ההתקדמות נשמרת רק במכשיר שלכם.</p><ShasWall list={list} /></main>;
}
