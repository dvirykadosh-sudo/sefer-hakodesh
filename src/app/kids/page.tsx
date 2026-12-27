import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { ART } from "@/data/kid-art";
import { HOLIDAYS, KID, parashot } from "@/lib/alon";
import { weekParasha } from "@/lib/week-parasha";

const description = "סיפורי התורה לילדים: סיפור קצר ומצויר לכל פרשה ולכל חג, עם הקראה, שאלה ודף צביעה.";
export const metadata: Metadata = { title: "סיפורי התורה לילדים", description, openGraph: { title: "סיפורי התורה לילדים", description, images: [ogPage("/kids")] } };

export const revalidate = 3600;

const MORE: [string, string][] = [["/kids/tonight", "סיפור לפני השינה"], ["/kids/chazal", "סיפורי חז״ל"], ["/kids/questions", "ילדים שואלים"], ["/kids/riddle", "חידת היום"], ["/kids/letters", "מילה מן הפרשה"], ["/kids/noah", "בונים תיבה"], ["/kids/basket", "סל המצוות"], ["/kids/mitzvah", "מצווה לשבוע"], ["/kids/mishnah", "משנה ראשונה"], ["/kids/rashi", "רש״י ראשון"], ["/family/together", "לומדים בבית"], ["/family/talks", "שיחות משפחה"], ["/kids/world", "עולם הילדים"], ["/play", "פאזל, מבוך ומשחקים"], ["/learn", "חידון תנ״ך"], ["/choshen", "אבני החושן"], ["/gates/melachot/color", "דפי צביעה"], ["/alon", "עלון עם חידות"], ["/maps", "מפות המסעות"], ["/read", "לומדים לקרוא"]];

export default async function KidsPage() {
  await perRequest();
  const list = parashot();
  const week = (await weekParasha().catch(() => null))?.p;
  const now = week && KID[week.id] ? week : null;
  const groups = [...[...new Set(list.map((p) => p.book))].map((b) => ({ h: b, items: list.filter((p) => p.book === b).map((p) => ({ id: p.id, he: p.he, mo: KID[p.id].mo[0] })) })), { h: "חגים ומועדים", items: HOLIDAYS.map((h) => ({ id: h.id, he: h.he, mo: h.kid.mo[0] })) }];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="garden" y="55%" />
      <Breadcrumbs items={[{ label: "סיפורי התורה" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">סיפורי התורה</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">סיפור קצר לכל פרשה ולכל חג. אפשר לקרוא יחד לפני השינה, או להקשיב.</p>
      {now && (
        <Link href={`/kids/${now.id}`} className="press mt-8 flex items-center gap-5 rounded-2xl bg-[#f4ead2] p-5 text-[#2a1d10] sm:gap-8 sm:p-7" data-kids-week>
          <span className="block h-24 w-24 shrink-0 sm:h-32 sm:w-32"><svg viewBox="0 0 100 100" className="k-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[KID[now.id].mo[0]] }} /></span>
          <span><span className="block text-lg">הסיפור של השבוע</span><b className="mt-1 block font-serif text-4xl sm:text-5xl">{now.he}</b></span>
        </Link>
      )}
      <nav aria-label="עוד לילדים" className="mt-6"><ul className="flex flex-wrap gap-2">{MORE.map(([u, t]) => <li key={u}><Link href={u} className="press flex min-h-12 items-center rounded-lg border border-line bg-surface px-5 font-semibold hover:border-accent">{t}</Link></li>)}</ul></nav>
      {groups.map((g) => (
        <section key={g.h} className="mt-12" aria-label={g.h}>
          <h2 className="font-serif text-3xl font-bold">{g.h}</h2>
          <ul className="kid-grid">
            {g.items.map((x) => <li key={x.id}><Link href={`/kids/${x.id}`} className="press"><svg viewBox="0 0 100 100" className="k-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[x.mo] }} /><b>{x.he}</b></Link></li>)}
          </ul>
        </section>
      ))}
      <p className="mt-10 text-lg"><Link href="/family" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">לימוד הורים וילדים</Link></p>
    </main>
  );
}
