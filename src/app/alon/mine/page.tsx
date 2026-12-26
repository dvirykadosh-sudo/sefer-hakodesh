import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import MyAlon from "@/components/alon/MyAlon";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { alonStory, essaysOf, KID, parashot } from "@/lib/alon";
import { addDays, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { parashaOf, utc } from "@/lib/hebrew-year";
import { nextFriday } from "@/lib/zmanim";

const description = "בונים עלון משלכם: בוחרים מאמרים, מוסיפים הודעות וזמני תפילות, ומדפיסים.";
export const metadata: Metadata = { title: "עלון אישי", description, openGraph: { title: "עלון אישי", description, images: [ogPage("/alon/mine")] } };

export default async function MinePage({ searchParams }: { searchParams: Promise<{ p?: string | string[] }> }) {
  const want = (await searchParams).p, list = parashot(), sat = addDays(toIso(nextFriday(parseIso(todayIso())!)), 1);
  const p = list.find((x) => x.id === want) ?? list[(parashaOf(utc(sat))[0] ?? 1) - 1], s = alonStory(p.code, p.id, 0, true);
  const items = [...essaysOf(p.code, p.id).map((e) => ({ t: e.t, ps: e.ps })), { t: s.t, ps: [{ h: false, x: s.tale }, { h: true, x: "מה לומדים" }, { h: false, x: s.learn }] }, { t: "שאלות לשולחן", ps: KID[p.id].q.map(([q, a]) => ({ h: false, x: `${q} (${a})` })) }];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print"><Breadcrumbs items={[{ href: "/alon", label: "עלונים" }, { label: "עלון אישי" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">עלון אישי</h1><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
        <form className="mt-6 flex flex-wrap items-end gap-3"><label>פרשה<select name="p" key={p.id} defaultValue={p.id} className="mt-1 block min-h-12 rounded-lg border border-line bg-bg px-3">{list.map((x) => <option key={x.id} value={x.id}>{x.he}</option>)}</select></label><button className="press min-h-12 rounded-lg border border-line px-6 font-semibold hover:border-accent">הצגה</button></form></div>
      <MyAlon key={p.id} title={`פרשת ${p.he}`} items={items} />
    </main>
  );
}
