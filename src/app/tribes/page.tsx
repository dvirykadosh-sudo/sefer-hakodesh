import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Tribes from "@/components/world/Tribes";
import { drawMap, getMap, spot } from "@/lib/maps";
import { localBook, plainText, verseRef } from "@/lib/tanakh-local";

const description = "שנים עשר השבטים: הדגל והסמל לפי המדרש, הנחלה על המפה, וברכת יעקב.";
export const metadata: Metadata = { title: "שנים עשר השבטים", description, openGraph: { title: "שנים עשר השבטים", description, images: [ogPage("/tribes")] } };
/** גבולות מקורבים מאוד, לפי יהושע י״ג עד י״ט */
const AREAS: [string, string][] = [["יהודה", "34.55,31.62 34.95,31.75 35.2,31.77 35.47,31.75 35.45,31.12 34.95,30.98 34.35,31.2"], ["שמעון", "34.42,31.36 34.95,31.38 34.98,31.1 34.45,31.14"], ["בנימין", "35,31.9 35.12,31.95 35.52,31.92 35.53,31.77 35.2,31.78 35,31.8"], ["דן", "34.74,32.08 34.95,32.1 35,31.9 35,31.78 34.7,31.78"], ["אפרים", "34.83,32.2 35.2,32.2 35.52,32.1 35.52,31.93 35.12,31.96 34.95,32.1 34.78,32.1"], ["מנשה במערב", "34.9,32.5 35.12,32.54 35.4,32.44 35.54,32.35 35.52,32.11 35.2,32.21 34.83,32.21"], ["יששכר", "35.2,32.62 35.4,32.7 35.56,32.67 35.54,32.38 35.4,32.46 35.15,32.55"], ["זבולון", "35.1,32.72 35.15,32.86 35.38,32.86 35.4,32.71 35.2,32.63"], ["אשר", "34.95,32.6 34.99,32.82 35.09,32.93 35.13,33.1 35.24,33.35 35.33,33.35 35.3,32.87 35.14,32.87 35.09,32.72"], ["נפתלי", "35.31,32.87 35.35,33.35 35.62,33.3 35.6,32.92 35.52,32.72 35.41,32.71 35.39,32.87"], ["ראובן", "35.57,31.85 35.98,31.85 35.98,31.45 35.6,31.45"], ["גד", "35.56,31.87 35.58,32.42 35.92,32.36 36.02,31.87"], ["מנשה במזרח", "35.6,32.46 35.66,33.2 36.35,33.2 36.35,32.4 35.92,32.38"]];
const BLESS: Record<string, number> = { "ראובן": 3, "שמעון": 5, "לוי": 5, "יהודה": 9, "זבולון": 13, "יששכר": 14, "דן": 16, "גד": 19, "אשר": 20, "נפתלי": 21, "יוסף": 22, "בנימין": 27 };
export default function TribesPage() {
  const d = drawMap(getMap("tribes")!), g = localBook("Genesis")![48];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/maps", label: "מפות התנ״ך" }, { label: "שנים עשר השבטים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">שנים עשר השבטים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">לוחצים על דגל ורואים את האבן, הסמל, הנחלה והברכה.</p>
      <Tribes w={d.w} h={d.h} sea={d.sea} rivers={d.rivers} areas={AREAS.map(([he, s]) => ({ he, path: `M${s.split(" ").map((p) => spot("i", p.split(",").map(Number) as [number, number], -999)!.join(" ")).join("L")}Z` }))} bless={Object.fromEntries(Object.entries(BLESS).map(([t, n]) => [t, { v: plainText(g[n - 1]).replace(/[\u0591-\u05af\u05bd]/g, "").replace(/\{[פס]\}/g, "").trim(), href: `/study/Genesis.49.${n}`, ref: verseRef(`Genesis.49.${n}`) }]))} />
      <p className="mt-10 max-w-3xl leading-relaxed text-muted">הצבעים והסמלים לפי במדבר רבה, פרשה ב. גבולות הנחלות סכמטיים, ויש בהם שיטות.</p>
      <p className="flex flex-wrap gap-x-8">{[["/study/Bamidbar_Rabbah.2", "במדבר רבה, פרשה ב"], ["/choshen", "אבני החושן"], ["/study/Joshua.15", "הנחלות בספר יהושע"]].map(([h, t]) => <Link key={h} href={h} className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">{t}</Link>)}</p>
    </main>
  );
}
