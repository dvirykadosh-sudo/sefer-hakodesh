import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import GateList from "@/components/school/GateList";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageScene from "@/components/ui/PageScene";
import { gateScene } from "@/data/scenes-list";
import { gateGroups } from "@/lib/gates";

const description = "שערי לימוד לפי נושא: תנ״ך, מידות, אמונה, תפילה, הלכה, חגים, משפחה, תלמוד, מפרשים, לשון והיסטוריה. בכל שער מקורות, הסבר קצר ובוחן.";
export const metadata: Metadata = { title: "שערי לימוד", description, openGraph: { title: "שערי לימוד", description, images: [ogPage("/gates")] } };

export default function GatesPage() {
  const groups = gateGroups().map(([k, l]) => [k, l.map((g) => ({ h: `/gates/${g.id}`, t: g.t, x: g.sub, s: gateScene(g.id, k) }))] as const).map(([k, l]) => ({ k, l: k === "הלכה" ? [...l, { h: "/stories", t: "סיפור והלכה", x: "סיפור מהתנ״ך וההלכה שחכמים למדו ממנו", s: "p-mishpatim" }] : l }));
  // ציור מופיע פעם אחת בעמוד; שער שהציור שלו כבר הופיע מוצג בלי תמונה
  const seen = new Set<string>();
  for (const g of groups) for (const r of g.l) { if (seen.has(r.s)) r.s = ""; else seen.add(r.s); }
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="gate" y="55%" />
      <Breadcrumbs items={[{ label: "שערי לימוד" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">שערי לימוד</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">נכנסים דרך נושא. בכל שער מקורות, הסבר קצר, בוחן ודרך אל הטקסט המלא עם המפרשים.</p>
      <GateList groups={groups} />
    </main>
  );
}
