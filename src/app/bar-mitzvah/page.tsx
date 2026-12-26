import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import BarMitzvah from "@/components/school/BarMitzvah";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot } from "@/lib/alon";
import { softName } from "@/lib/puzzles";

const description = "הכנה לבר ולבת מצווה: התאריך העברי, השבת, הפרשה שלי ורשימת הכנות. החישוב נעשה במכשיר שלכם.";
export const metadata: Metadata = { title: "הכנה לבר ולבת מצווה", description, openGraph: { title: "הכנה לבר ולבת מצווה", description, images: [ogPage("/bar-mitzvah")] } };

export default function BarMitzvahPage() {
  const list = parashot().map((p) => ({ id: p.id, he: p.he, code: p.code, verse: softName(String(KID[p.id].v[3])), ask: KID[p.id].d }));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "בר ובת מצווה" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">בר ובת מצווה</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">כותבים תאריך לידה, ומקבלים את היום העברי, את השבת ואת הפרשה. התאריך לא נשלח לשום מקום.</p>
      <BarMitzvah list={list} />
    </main>
  );
}
