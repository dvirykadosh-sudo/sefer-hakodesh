import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import KidsWorld from "@/components/play/KidsWorld";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID, parashot } from "@/lib/alon";

const description = "עולם הילדים: לוח מסע של כל הפרשות, אלבום מדבקות, תיבת נח, בניית המשכן, צביעה, חיפוש בציור ואותיות.";
export const metadata: Metadata = { title: "עולם הילדים", description, openGraph: { title: "עולם הילדים", description, images: [ogPage("/kids/world")] } };
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/kids", label: "סיפורי התורה" }, { label: "עולם הילדים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">עולם הילדים</h1>
      <KidsWorld stops={parashot().map((p) => ({ id: p.id, he: p.he, book: p.book, mo: KID[p.id].mo[0] }))} />
    </main>
  );
}
