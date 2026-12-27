import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import { getCommentatorProfiles} from "@/lib/commentator-profiles";
import { ERA_LABELS, type Era } from "@/lib/commentators";
import PlacesMap from "@/components/commentators/PlacesMap";
import SageWall from "@/components/commentators/SageWall";
import { SageBook } from "@/components/disputes/DisputeArt";
import { lifeOf } from "@/data/sage-lives";
import { placeOf } from "@/data/author-places";
import Avatar from "@/components/fun/Avatar";
import CommentatorTimeline from "@/components/commentators/CommentatorTimeline";

export const revalidate = 600;
export const metadata: Metadata = { openGraph: { images: [ogPage("/commentators")] }, title: "המפרשים — ציר זמן", description: "ציר הזמן של המפרשים במפת המחלוקות: מתי חיו, היכן, ובכמה מחלוקות הם משתתפים." };

const ERA_COLOR: Record<Era, string> = {
  TANNAIM_AMORAIM: "var(--c-mishnah)",
  TARGUM: "var(--c-tanakh)",
  GEONIM: "var(--sky)",
  RISHONIM: "var(--c-bavli)",
  ACHARONIM: "var(--c-yerushalmi)",
  OTHER: "var(--muted)",
};

export default async function CommentatorsPage() {
  await perRequest();
  const all = await getCommentatorProfiles();
  const dated = all.filter((c) => c.years).sort((a, b) => a.years!.from - b.years!.from);
  const undated = all.filter((c) => !c.years);
  const points = all.flatMap((c) =>
    [c.profile?.birthPlace, c.profile?.deathPlace].flatMap((en) => {
      const p = placeOf(en);
      return p ? [{ slug: c.slug, he: c.nameHe, place: p.he, at: p.at }] : [];
    }),
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <PageScene name="beit-midrash" y="60%" />
      <Breadcrumbs items={[{ label: "המפרשים" }]} />
      <header className="animate-fade-up mb-8">
        <h1 className="font-serif text-5xl font-bold sm:text-6xl">המפרשים לאורך הדורות</h1>
        <p className="mt-2 max-w-2xl text-muted">
          כל מי שמשתתף במפת המחלוקות, על ציר זמן אחד — מבית שמאי ובית הלל ועד האחרונים. השנים והביוגרפיות מגיעות מ-Sefaria; שנים מסומנות ב״~״ הן משוערות.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {(Object.keys(ERA_COLOR) as Era[])
            .filter((e) => all.some((c) => c.era === e))
            .map((e) => (
              <span key={e} className="inline-flex items-center gap-1 rounded-lg bg-surface px-2 py-0.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: ERA_COLOR[e] }} /> {ERA_LABELS[e]}
              </span>
            ))}
        </div>
      </header>

      <SageWall items={all.map((c) => ({ slug: c.slug, he: c.nameHe, century: c.years ? Math.max(1, Math.ceil(((c.years.from + c.years.to) / 2) / 100)) : null, land: lifeOf(c.slug)?.land ?? "ארץ אחרת", years: c.years ? `${c.years.approx ? "בערך " : ""}${c.years.from < 0 ? `${-c.years.from} לפנה״ס` : c.years.from} עד ${c.years.to}` : "", book: <SageBook slug={c.slug} name={c.nameHe} mini /> }))} />

      <CommentatorTimeline rows={dated.map(({ slug, nameHe, era, disputes, years }) => ({ slug, nameHe, era, disputes, years }))} />

      <PlacesMap points={points} />

      {undated.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-semibold text-muted">ללא שנים ידועות</h2>
          <div className="flex flex-wrap gap-2">
            {undated.map((c) => (
              <Link key={c.slug} href={`/commentators/${encodeURIComponent(c.slug)}`} className="press flex items-center gap-2 rounded-full border border-line bg-surface py-1 pe-3 ps-1 text-sm">
                <Avatar name={c.nameHe} colorKey={c.slug} size="sm" /> <span className="mf">{c.nameHe}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
