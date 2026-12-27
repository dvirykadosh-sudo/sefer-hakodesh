import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthorWorks, getCommentatorPage } from "@/lib/commentator-profiles";
import { commentatorForTopic, ERA_LABELS } from "@/lib/commentators";
import { positionColor } from "@/lib/disputes";
import { studyHref, safeDecode } from "@/lib/refs";
import BookCover from "@/components/ui/BookCover";
import Avatar from "@/components/fun/Avatar";
import CommentatorEntries, { StartWith, type EntryItem } from "@/components/commentators/CommentatorEntries";
import { BOOKS } from "@/lib/catalog";
import { placeOf } from "@/data/author-places";
import { within } from "@/lib/within";
import { SageBook } from "@/components/disputes/DisputeArt";
import { lifeOf } from "@/data/sage-lives";
import { introOf } from "@/data/commentator-intros";
import { LifeLines, LifeStations, StudyFamily, WorksShelf } from "@/components/commentators/SageLife";
import { knownYears } from "@/lib/commentator-profiles";

// נבנה בביקור הראשון ונשמר לעשר דקות; נתוני Sefaria נשמרים ליממה
export const revalidate = 600;
export const generateStaticParams = () => [];

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const slug = safeDecode((await params).slug);
  return { openGraph: { images: [ogPage("/commentators")] }, title: `${slug} — מפרש`, description: `השיטות של ${slug} במפת המחלוקות, עם ביוגרפיה מ-Sefaria.` };
}

/** למפרשים שציירנו להם כריכה (SEDER ב-gen-covers.mjs) */
const COVER: Record<string, string> = { Rashi: "RASHI", Ramban: "RAMBAN", "Or HaChaim": "ORHACHAIM" };

const yr = (y: number) => (y < 0 ? `${-y} לפנה״ס` : String(y));

export default async function CommentatorPage({ params }: Params) {
  const slug = safeDecode((await params).slug);
  // קישור לפי מזהה הנושא ב-Sefaria (מכרטיס המחבר) — מפנים לשם המפרש
  const fromTopic = commentatorForTopic(slug);
  if (fromTopic && fromTopic !== slug) redirect(`/commentators/${encodeURIComponent(fromTopic)}`);
  const c = await getCommentatorPage(slug);
  if (!c) notFound();
  const p = c.profile;
  const works = p ? await within(getAuthorWorks(p.slug), 6000).catch(() => []) : [];
  const place = (en?: string | null) => placeOf(en)?.he ?? en;
  const items: EntryItem[] = c.entries.map(({ dispute: d, position }) => {
    const pos = d.positions[position];
    const bi = BOOKS.findIndex((b) => b.en === d.book || d.ref.startsWith(`${b.en.replace(/ /g, "_")}.`));
    return {
      id: d.id,
      topic: d.topic,
      heRef: d.heRef,
      href: studyHref(`${d.ref}.${d.segment}`),
      book: bi >= 0 ? BOOKS[bi].he : d.heRef.split(" ")[0],
      order: (bi >= 0 ? bi : 9999) * 10000 + d.segment,
      position,
      label: pos.label,
      summary: pos.summary,
      quote: pos.holders.find((h) => h.slug === c.slug)?.quote ?? "",
      others: d.positions.filter((_, j) => j !== position).flatMap((o) => o.holders.map((h) => h.nameHe)),
    };
  });

  // ציטוט מייצג: הקצר שבין הציטוטים שנבדקו מול המקור
  const say = c.entries.flatMap(({ dispute: d, position }) => { const q = d.positions[position].holders.find((h) => h.slug === c.slug)?.quote ?? ""; return [...q.matchAll(/"([^"]{24,150})"/g)].map((m) => ({ x: m[1].replace(/^[\s.…]+|[\s…]+$/g, ""), d })); }).sort((a, b) => Math.abs(a.x.length - 70) - Math.abs(b.x.length - 70))[0];
  const spans = c.years ? await within(knownYears(), 4000).catch(() => []) : [];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/commentators", label: "המפרשים" }, { label: c.nameHe }]} />
      <header className="animate-pop mt-3 flex flex-col gap-5 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:flex-row">
        {p?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt="" className="h-32 w-32 shrink-0 rounded-3xl object-cover shadow" />
        ) : lifeOf(c.slug) ? (
          <SageBook slug={c.slug} name={c.nameHe} />
        ) : (
          <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-3xl bg-surface-2 text-5xl">
            <Avatar name={c.nameHe} colorKey={c.slug} />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="mf text-5xl sm:text-6xl">{c.nameHe}</h1>
          <p className="mt-1 text-sm text-muted">
            {[ERA_LABELS[c.era], c.years && `${c.years.approx ? "~" : ""}${yr(c.years.from)}-${yr(c.years.to)}`, place(p?.birthPlace), p?.deathPlace !== p?.birthPlace ? place(p?.deathPlace) : null].filter(Boolean).join(" · ")}
          </p>
          {p?.bioHe ? <p className="mt-3 leading-relaxed">{p.bioHe}</p> : <p className="mt-3 text-muted">אין ביוגרפיה ב-Sefaria עבור {c.nameHe}.</p>}
          {items[0] && (
            <div className="mt-3">
              <StartWith slug={c.slug} nameHe={c.nameHe} href={[...items].sort((a, b) => a.order - b.order)[0].href} />
            </div>
          )}
          <div className="mt-3 flex gap-4 text-sm">
            {p?.heWiki && (
              <a href={p.heWiki} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                ויקיפדיה ↗
              </a>
            )}
            {p && (
              <a href={`https://www.sefaria.org/topics/${p.slug}`} target="_blank" rel="noreferrer" className="text-muted hover:underline">
                ב-Sefaria ↗
              </a>
            )}
          </div>
        </div>
        {COVER[c.slug] && <BookCover en={COVER[c.slug]} he={c.slug === "Or HaChaim" ? "אור החיים" : c.nameHe} corpus="TANAKH" group="מפרשי התורה" size="large" className="!w-36 shrink-0 self-center sm:ms-auto sm:!w-44" />}
      </header>

      {say && <figure className="say" data-say><blockquote>{say.x}</blockquote><figcaption>{c.nameHe}, <Link href={`/disputes/${encodeURIComponent(say.d.id)}`}>{say.d.heRef}</Link></figcaption></figure>}
      {introOf(c.slug) && (() => { const [, , way, look, start] = introOf(c.slug)!; return <section className="my-8 max-w-2xl" data-intro><h2 className="font-serif text-3xl font-bold">איך קוראים את {c.nameHe}</h2><p className="mt-2 text-lg leading-relaxed">{way}</p><p className="mt-1 text-lg leading-relaxed"><b className="font-semibold">מה לחפש:</b> {look}</p><Link href={`/study/${start}`} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">מקום טוב להתחיל בו</Link></section>; })()}
      <LifeStations slug={c.slug} name={c.nameHe} />
      <StudyFamily slug={c.slug} name={c.nameHe} />
      {c.years && <LifeLines me={{ slug: c.slug, he: c.nameHe, from: c.years.from, to: c.years.to }} all={spans} />}

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <h2 className="mb-3 font-serif text-2xl font-bold">השיטות של {c.nameHe} ({c.entries.length})</h2>
          <CommentatorEntries items={items} nameHe={c.nameHe} />
          {works.length > 0 && (
            <div className="mt-8" data-author-works>
              <h2 className="mb-3 font-serif text-2xl font-bold">החיבורים ב-Sefaria ({works.length})</h2>
              <WorksShelf slug={c.slug} works={works} />
              <ul className="divide-y divide-line border-y border-line">
                {works.map((w) => (
                  <li key={w.en || w.he} className="py-2">
                    <a href={`https://www.sefaria.org/${encodeURIComponent(w.en.replace(/ /g, "_"))}?lang=he`} target="_blank" rel="noopener noreferrer" className="font-serif text-lg font-bold hover:text-accent">{w.he}</a>
                    {w.year && <span className="ms-2 text-sm text-muted">{yr(w.year)}</span>}
                    {w.desc && <p className="text-sm text-muted">{w.desc}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <aside>
          <h2 className="mb-3 font-serif text-xl font-bold">שותפים ויריבים</h2>
          {(() => {
            const rival = [...c.relations].sort((x, y) => y.disagree - x.disagree)[0];
            const ally = [...c.relations].sort((x, y) => y.agree - x.agree)[0];
            return rival && rival.disagree > 0 ? (
              <p className="mb-3 rounded-xl bg-surface-2 px-3 py-2 text-sm" data-top-rival>
                חולק הכי הרבה עם{" "}
                <Link href={`/disputes?a=${encodeURIComponent(c.slug)}&b=${encodeURIComponent(rival.slug)}`} className="font-bold text-accent hover:underline">
                  {rival.nameHe}
                </Link>{" "}
                ({rival.disagree})
                {ally && ally.agree > 0 && (
                  <>
                    <br />
                    מסכים הכי הרבה עם <b>{ally.nameHe}</b> ({ally.agree})
                  </>
                )}
              </p>
            ) : null;
          })()}
          {c.relations.length === 0 ? (
            <p className="text-sm text-muted">—</p>
          ) : (
            <ul className="space-y-2">
              {c.relations.map((r) => {
                const total = r.agree + r.disagree;
                return (
                  <li key={r.slug}>
                    <Link href={`/commentators/${encodeURIComponent(r.slug)}`} className="group block rounded-xl p-2 transition hover:bg-surface">
                      <span className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium group-hover:text-accent">
                          <Avatar name={r.nameHe} colorKey={r.slug} size="sm" /> {r.nameHe}
                        </span>
                        <span className="text-xs text-muted">
                          {r.agree} מסכים · {r.disagree} חולק
                        </span>
                      </span>
                      <span className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                        <span className="bg-[var(--c-mishnah)]" style={{ width: `${(r.agree / total) * 100}%` }} />
                        <span className="bg-[var(--c-bavli)]" style={{ width: `${(r.disagree / total) * 100}%` }} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {c.entries.length > 0 && (
            <Link href={`/disputes?a=${encodeURIComponent(c.slug)}`} className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">
              השוואה במפת המחלוקות ←
            </Link>
          )}
        </aside>
      </div>
    </main>
  );
}
