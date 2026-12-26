import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import ReadHebrew from "@/components/school/ReadHebrew";
import RecordBox from "@/components/school/RecordBox";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { KID } from "@/lib/alon";
import { bareWord } from "@/lib/puzzles";

const description = "לומדים לקרוא בלשון הקודש: אותיות, תנועות, הברות, מילים מהתורה וכתב רש״י.";
export const metadata: Metadata = { title: "לומדים לקרוא", description, openGraph: { title: "לומדים לקרוא", description, images: [ogPage("/read")] } };

export default function ReadPage() {
  const words = [...new Set(Object.values(KID).flatMap((k) => String(k.v[3]).split(/[\s־]+/)).map((w) => w.replace(/[׃׀,.:]/g, "")))].filter((w) => { const b = bareWord(w); return b.length > 1 && b.length < 7 && !/^[ולבכמש]?(יהוה|אלה.*|אל|אדני)$/.test(b); });
  const by = (a: number, z: number) => words.filter((w) => { const n = bareWord(w).length; return n >= a && n <= z; });
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/learn", label: "לתלמידים" }, { label: "לומדים לקרוא" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">לומדים לקרוא</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">חמש דקות ביום, שלב אחרי שלב. לוחצים על אות או מילה כדי לשמוע אותה, אם במכשיר יש קול בעברית.</p>
      <ReadHebrew levels={[by(2, 2), by(3, 3), by(4, 6)]} />
      <RecordBox id="read" title="שומעים את עצמי קורא" text="הקליטו קריאה קצרה, הקשיבו ונסו שוב." />
    </main>
  );
}
