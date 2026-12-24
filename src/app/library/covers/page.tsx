import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import CoverWall, { type WallItem } from "@/components/library/CoverWall";
import seders from "@/data/seder-covers.json";
import { ogImage } from "@/lib/og";
import { getIndex } from "@/lib/sifrei";

export const metadata: Metadata = {
  title: "קיר הכריכות",
  description: "הכריכות המצוירות של כל ספרי התנ״ך, של סדרי המשנה והתלמוד ושל 54 פרשות התורה, לצפייה, להורדה וכטפט לטלפון.",
  openGraph: { images: [ogImage("home")] },
};

export default function CoversPage() {
  const sections = getIndex()?.sections ?? [];
  const oral = Object.entries(seders).map(([key, [code]]): WallItem => {
    const bavli = key === "BAVLI", avot = key === "Pirkei Avot";
    return { src: `/covers/${code}.webp`, he: bavli ? "תלמוד בבלי" : avot ? "פרקי אבות" : key, sub: bavli ? "תורה שבעל פה" : "משנה", href: avot ? "/book/Pirkei_Avot" : `/library?corpus=${bavli ? "BAVLI" : "MISHNAH"}`, group: "משנה ותלמוד", w: 720, h: 1016 };
  });
  const items: WallItem[] = [
    ...sections.flatMap((s) => s.books.map((b): WallItem => ({ src: `/covers/book-${b.code}.webp`, he: b.he, sub: s.he, href: `/sifrei/${b.code}`, group: s.he, w: 720, h: 1016 }))),
    ...oral,
    ...sections.flatMap((s) => s.books.flatMap((b) => (b.parashot ?? []).map((p): WallItem => ({ src: `/covers/${b.code}-${p.id}.webp`, he: p.he, sub: `פרשה בספר ${b.he}`, href: `/sifrei/${b.code}/${p.id}`, group: "פרשות השבוע", w: 720, h: 1080 })))),
  ];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/library", label: "כל הספרים" }, { label: "קיר הכריכות" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-6xl">קיר הכריכות</h1>
      <p className="mb-8 mt-3 max-w-2xl text-lg leading-relaxed text-muted">הכריכות שציירנו לכל ספרי התנ״ך, לסדרי המשנה והתלמוד ולפרשות השבוע. לחיצה פותחת כריכה בגודל מלא, ומשם אפשר להוריד אותה או להפוך אותה לטפט לטלפון.</p>
      <CoverWall items={items} groups={[...sections.map((s) => s.he), "משנה ותלמוד", "פרשות השבוע"]} />
    </main>
  );
}
