import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import TopicsIndex, { type Topic } from "@/components/school/TopicsIndex";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { GLOSSARY } from "@/data/glossary";
import { GATES } from "@/lib/gates";
import { STORIES } from "@/lib/stories";

const description = "אנציקלופדיה של נושאים מהאתר: אישים, מקומות, מצוות, מידות ומושגים, מא׳ ועד ת׳.";
export const metadata: Metadata = { title: "אנציקלופדיית נושאים", description, openGraph: { title: "אנציקלופדיית נושאים", description, images: [ogPage("/topics")] } };

export default function TopicsPage() {
  const list: Topic[] = [
    ...GATES.flatMap((g) => g.parts.flatMap((p, i) => p.items.map((it, j) => ({ t: it.t, x: it.x, u: `/gates/${g.id}#g${i}-${j}`, g: g.t })))),
    ...STORIES.map((s) => ({ t: s.t, x: s.tale, u: `/stories/${s.id}`, g: "סיפור והלכה" })),
    ...GLOSSARY.filter((e) => e.kind === "term").map((e) => ({ t: e.term, x: e.meaning, u: `/dictionary?q=${encodeURIComponent(e.term)}`, g: "מונח לימוד" })),
  ].sort((a, b) => a.t.localeCompare(b.t, "he"));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "אנציקלופדיית נושאים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">אנציקלופדיית נושאים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{list.length} ערכים קצרים, וכל אחד מוביל למקור ולהסבר.</p>
      <TopicsIndex list={list} />
    </main>
  );
}
