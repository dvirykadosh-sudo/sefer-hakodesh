import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import CoverWall, { type WallItem } from "@/components/library/CoverWall";
import seders from "@/data/seder-covers.json";
import { ogImage } from "@/lib/og";
import { getIndex } from "@/lib/sifrei";

export const metadata: Metadata = {
  title: "קיר הכריכות",
  description: "הכריכות המצוירות של כל ספרי התנ״ך, של המשנה, התלמוד, המדרש, ההלכה, המוסר והסידור ושל 54 פרשות התורה, לצפייה, להורדה וכטפט לטלפון.",
  openGraph: { images: [ogImage("home")] },
};

/** ספרים שיש להם דף משלהם, ולא מדף בספרייה */
const OWN: Record<string, [href: string, group: string]> = {
  MACHZOR: ["/machzor", "מוסר, מחשבה ותפילה"],
  SELICHOT: ["/machzor/selichot", "מוסר, מחשבה ותפילה"],
  KINOT: ["/machzor/tisha-beav", "מוסר, מחשבה ותפילה"],
  REGALIM: ["/machzor/shalosh-regalim", "מוסר, מחשבה ותפילה"],
  CHAFETZCHAIM: ["/texts/chafetz-chaim", "מדרש והלכה"],
  BENISHHAI: ["/texts/ben-ish-hai", "מדרש והלכה"],
};

export default function CoversPage() {
  const sections = getIndex()?.sections ?? [];
  const oral = Object.entries(seders).map(([key, [code, , he, sub]]): WallItem => {
    const c = code.slice(6);
    const corpus = /^[A-Z]+$/.test(key) ? key : ["rt", "rm", "mh", "ag", "tn", "ey"].includes(c) ? "MIDRASH" : ["rb", "sa", "tu", "mr", "ch", "kt", "sm"].includes(c) ? "HALAKHA" : ["mu", "sl", "cl", "ms", "zh", "mn", "tv", "my", "td", "py", "ty", "br", "ti", "hr"].includes(c) ? "MACHSHAVA" : "MISHNAH";
    const own = OWN[corpus];
    const commentator = { RASHI: "Rashi", RAMBAN: "Ramban", ORHACHAIM: "Or HaChaim" }[corpus];
    const group = commentator ? "מפרשי התורה" : own ? own[1] : corpus === "MIDRASH" || corpus === "HALAKHA" ? "מדרש והלכה" : corpus === "MACHSHAVA" || ["SIDDUR", "HAGGADAH"].includes(corpus) ? "מוסר, מחשבה ותפילה" : "משנה ותלמוד";
    return { src: `/covers/${code}.webp`, he, sub, href: own ? own[0] : commentator ? `/commentators/${encodeURIComponent(commentator)}` : corpus === "SIDDUR" ? "/siddur" : corpus === "HAGGADAH" ? "/texts/haggadah" : key === "Pirkei Avot" ? "/book/Pirkei_Avot" : `/library?corpus=${corpus}`, group, w: 720, h: 1016 };
  });
  const items: WallItem[] = [
    ...sections.flatMap((s) => s.books.map((b): WallItem => ({ src: `/covers/book-${b.code}.webp`, he: b.he, sub: s.he, href: `/sifrei/${b.code}`, group: s.he, w: 720, h: 1016 }))),
    ...oral,
    ...sections.flatMap((s) => s.books.flatMap((b) => (b.parashot ?? []).map((p): WallItem => ({ src: `/covers/${b.code}-${p.id}.webp`, he: p.he, sub: `פרשה בספר ${b.he}`, href: `/sifrei/${b.code}/${p.id}`, group: "פרשות השבוע", w: 720, h: 1080 })))),
  ];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="library-shelf" y="45%" />
      <Breadcrumbs items={[{ href: "/library", label: "כל הספרים" }, { label: "קיר הכריכות" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-6xl">קיר הכריכות</h1>
      <p className="mb-2 mt-3 max-w-2xl text-lg leading-relaxed text-muted">הכריכות שציירנו לכל ספרי התנ״ך, למשנה, לתלמוד, למדרש, להלכה, למוסר, לסידור ולפרשות השבוע. לחיצה פותחת כריכה בגודל מלא, ומשם אפשר להוריד אותה או להפוך אותה לטפט לטלפון.</p>
      <p className="mb-8"><a href="/scenes/phone-night.jpg" download="jerusalem-night.jpg" className="inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4">רקע לטלפון: חומת ירושלים בלילה</a></p>
      <CoverWall items={items} groups={[...sections.map((s) => s.he), "משנה ותלמוד", "מדרש והלכה", "מוסר, מחשבה ותפילה", "מפרשי התורה", "פרשות השבוע"]} />
    </main>
  );
}
