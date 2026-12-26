import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MarksList from "@/components/sifrei/MarksList";

export const metadata: Metadata = { openGraph: { images: [ogPage("/sifrei/marks")] }, title: "הסימונים וההערות שלי" };
export default function MarksPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/sifrei", label: "ספרי הקודש" }, { label: "הסימונים שלי" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">הסימונים וההערות שלי</h1>
      <p className="mt-2 text-muted">נשמרים בדפדפן הזה בלבד.</p>
      <MarksList />
    </main>
  );
}
