import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import ShareSiyum from "@/components/school/ShareSiyum";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { booksByCorpus } from "@/lib/catalog";

const description = "מחלקים תנ״ך, תהילים או משניות בין אנשי הקהילה ומסיימים יחד. רשימה מוכנה לשליחה ולהדפסה.";
export const metadata: Metadata = { title: "סיום משותף", description, openGraph: { title: "סיום משותף", description, images: [ogPage("/siyum-together")] } };

export default function SiyumTogetherPage() {
  const flat = (c: "TANAKH" | "MISHNAH") => booksByCorpus(c).map((b) => ({ he: b.he, n: b.chapters ?? 0, g: b.group ?? "" })).filter((b) => b.n);
  const tanakh = flat("TANAKH"), mishnah = flat("MISHNAH");
  const sets = [
    { id: "tehillim", he: "ספר תהילים", books: tanakh.filter((b) => b.n === 150) },
    { id: "torah", he: "חמישה חומשי תורה", books: tanakh.slice(0, 5) },
    { id: "tanakh", he: "כל התנ״ך", books: tanakh },
    ...[...new Set(mishnah.map((b) => b.g))].map((g) => ({ id: g, he: `משניות, ${g}`, books: mishnah.filter((b) => b.g === g) })),
    { id: "mishnah", he: "כל המשניות", books: mishnah },
  ];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ label: "סיום משותף" }]} /></div>
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">סיום משותף</h1>
      <p className="no-print mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים מה לומדים, כותבים מי משתתף, ומקבלים חלוקה שווה. השמות נשארים במכשיר שלכם.</p>
      <ShareSiyum sets={sets.map(({ id, he, books }) => ({ id, he, books: books.map((b) => [b.he, b.n] as [string, number]) }))} />
    </main>
  );
}
