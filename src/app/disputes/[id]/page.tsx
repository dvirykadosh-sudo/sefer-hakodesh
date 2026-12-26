import Verified from "@/components/kit/Verified";
import Terms from "@/components/kit/Terms";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { DisputeCard } from "@/components/study/DepthPanel";
import DisputeCase from "@/components/disputes/DisputeCase";
import FullQuote from "@/components/disputes/FullQuote";
import DisputeTools, { DisputePersonal } from "@/components/disputes/DisputeTools";
import { disputeHistory, getAllDisputes, getDispute } from "@/lib/disputes-server";
import { discussionQuestions, disputeDomain, disputeTags, eraTimeline, disputeHalakhaLinks, similarDisputes } from "@/lib/dispute-extras";
import ReportError from "@/components/disputes/ReportError";
import { ERA_LABELS, type Era } from "@/lib/commentators";
import { positionColor } from "@/lib/disputes";
import { studyHref, safeDecode } from "@/lib/refs";
import { siteUrl } from "@/lib/site";
import { ogImage } from "@/lib/og";
import { DisputeStory, DisputeTable, HalakhaSeal, PositionLines, VerseTree } from "@/components/disputes/DisputeArt";
import { CompareTwo, DisputeCardButton, DisputeScales, Levels } from "@/components/disputes/DisputePlay";
import { disputeScenes } from "@/data/dispute-scenes";
import { getPageSegments } from "@/lib/sefaria";
import { within } from "@/lib/within";
import { markPhrase } from "@/lib/mark-phrase";
import MiniCover from "@/components/ui/MiniCover";

const HISTORY_LABEL: Record<string, string> = { create: "נוספה למפה", edit: "נערכה", approve: "הצעה שאושרה", restore: "שוחזרה" };

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getDispute(safeDecode((await params).id)).catch(() => null);
  if (!d) return { title: "מחלוקת לא נמצאה" };
  const who = d.positions.map((p) => p.holders.map((h) => h.nameHe).join(" ו")).join(" נגד ");
  return {
    title: `${d.topic} — ${d.heRef}`,
    description: `${d.question} ${who}.`,
    alternates: { canonical: `${siteUrl()}/disputes/${encodeURIComponent(d.id)}` },
    openGraph: { title: `${d.topic} · ${who}`, description: d.question, type: "article", images: [ogImage(`d-${d.ref}.${d.segment}`, "disputes")] },
  };
}

export default async function DisputePage({ params }: Props) {
  const id = safeDecode((await params).id);
  const d = await getDispute(id).catch(() => null);
  if (!d) notFound();
  const all = await getAllDisputes();
  const similar = similarDisputes(d, all);
  const questions = discussionQuestions(d);
  const idx = all.findIndex((x) => x.id === d.id);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
  const url = `${siteUrl()}/disputes/${encodeURIComponent(d.id)}`;
  const sources = disputeHalakhaLinks(d);
  const domain = disputeDomain(d);
  const tags = disputeTags(d);
  const history = await disputeHistory(d.id);
  const seg = await within(getPageSegments(d.ref), 3500).then((l) => l.find((x) => x.n === d.segment)?.html ?? null).catch(() => null);
  const verse = seg && d.anchorText ? markPhrase(seg, d.anchorText) : null;
  return (
    <main className="dpg mx-auto max-w-4xl px-4 py-8">
      <PositionLines d={d} />
      <JsonLd data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: d.topic,
            description: d.question,
            inLanguage: "he",
            url,
            about: d.heRef,
            mentions: d.positions.flatMap((p) => p.holders.map((h) => ({ "@type": "Person", name: h.nameHe }))),
            ...(d.createdAt ? { datePublished: d.createdAt } : {}),
          }} />
      <Breadcrumbs items={[{ href: "/disputes", label: "מפת המחלוקות" }, { href: studyHref(d.ref), label: d.heRef }, { label: d.topic }]} />
      <div className="flex items-start justify-between gap-8">
      <div className="min-w-0">
      <p className="mt-4 font-semibold text-muted">מחלוקת ב{d.heRef}</p>
      <h1 className="mt-1 text-balance font-serif text-4xl font-bold leading-tight sm:text-5xl">{d.topic}</h1>
      <p className="mt-3 text-xl leading-relaxed"><Terms>{d.question}</Terms></p>
      <p className="mt-2 text-muted">{d.positions.map((p) => p.holders.map((h) => h.nameHe).join(" ו")).join(" מול ")}</p>
      </div>
      <MiniCover urlRef={d.ref} className="mt-6 hidden !w-32 sm:block" />
      </div>
      {verse && <blockquote className="dv" data-verse><p>{verse[0]}<mark>{verse[1]}</mark>{verse[2]}</p><cite>{d.heRef}</cite></blockquote>}
      <p className="mt-4 text-sm" data-verified>
        {d.origin === "SEED" ? (
          <Verified label="הציטוטים נבדקו מול המקור" />
        ) : (
          <span className="rounded-lg border border-gold px-2.5 py-0.5 text-gold" title="הוצעה בידי הקהילה ואושרה בידי עורך; העיגון נבדק בעת האישור">
            אושר בעריכה, הצעת קהילה
          </span>
        )}
      </p>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-base" data-dispute-tags>
        <Link href={`/disputes?domain=${encodeURIComponent(domain)}`} className="rounded-lg border border-line px-2.5 py-0.5 hover:text-gold">
          {domain}
        </Link>
        {tags.map((t) => (
          <Link key={t} href={`/disputes?tag=${encodeURIComponent(t)}`} className="rib">
            {t}
          </Link>
        ))}
        {(domain === "הלכה" || tags.length > 0) && (
          <Link href={`/ask?q=${encodeURIComponent(`מה ההלכה ב${d.topic}`)}`} className="rounded-lg border border-gold/60 px-2.5 py-0.5 text-gold hover:bg-accent-soft" data-ask-halakha>
            מה ההלכה? (שו״ע ורמב״ם)
          </Link>
        )}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link href={studyHref(`${d.ref}.${d.segment}`)} className="press rounded-lg bg-accent px-6 py-2.5 font-bold text-bg">
          ללמוד במקור: {d.heRef}
        </Link>
        <DisputeCardButton d={d} />
        <DisputeTools dispute={d} url={url} />
      </div>
      <Levels />
      <DisputeTable d={d} />
      <DisputeStory d={d} />
      <div className="lv2 dg2"><DisputeScales d={d} /><VerseTree d={d} /></div>
      <div className="lv2 mt-5">
        <DisputeCard dispute={d} bare />
      </div>
      <div className="lv3"><CompareTwo d={d} /></div>
      <DisputeCase dispute={d} scene={disputeScenes(d.topic)[4]} />
      <div className="lv2"><DisputePersonal dispute={d} /></div>
      {(d.nafkaMina || d.halakha || sources.length > 0) && (
        <section className="lv2 mt-5 grid gap-3 sm:grid-cols-2" aria-label="נפקא מינה והלכה">
          {d.nafkaMina && (
            <div className="relative overflow-hidden rounded-3xl border border-accent/60 bg-surface p-4 shadow-md" data-nafka-mina>
              <span aria-hidden className="absolute -end-2 -top-3 text-6xl opacity-10">
                <Icon name="bulb" />
              </span>
              <h2 className="font-serif text-xl font-bold text-accent">נפקא מינה — מה ההבדל למעשה?</h2>
              <p className="mt-1 text-lg leading-relaxed">{d.nafkaMina}</p>
            </div>
          )}
          {(d.halakha || sources.length > 0) && (
            <div className="rounded-3xl border border-gold/60 bg-accent-soft/50 p-4">
              <h2 className="font-bold text-gold">להלכה</h2>
              {d.halakha && <p className="mt-1 leading-relaxed">{d.halakha}</p>}
              {sources.length > 0 && (
                <p className="mt-2 flex flex-wrap gap-2 text-sm" data-halakha-sources>
                  {sources.map((s) => (
                    <Link key={s.href} href={s.href} className="rounded-lg border border-gold/60 px-3 py-0.5 hover:bg-accent-soft">
                      <Icon name="books" /> {s.label}
                    </Link>
                  ))}
                </p>
              )}
            </div>
          )}
        </section>
      )}
      <section aria-labelledby="dquotes" className="mt-6">
        <h2 id="dquotes" className="font-serif text-2xl font-bold">
          כל הציטוטים זה מול זה
        </h2>
        <div className="mt-2 grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 15rem), 1fr))` }}>
          {d.positions.map((p, i) => (
            <div key={p.id} className="rounded-2xl border bg-surface p-4" style={{ borderColor: `color-mix(in oklab, ${positionColor(i)} 50%, transparent)` }}>
              <p className="font-bold">
                <span className="rounded-lg border px-2 py-0.5 text-xs text-ink" style={{ borderColor: positionColor(i), background: `color-mix(in oklab, ${positionColor(i)} 15%, var(--surface))` }}>
                  {p.label}
                </span>
              </p>
              {p.holders.map((h) => (
                <figure key={h.slug} className="mt-3">
                  <figcaption className="text-sm font-semibold">
                    {h.nameHe}
                    {h.dibur && <span className="font-normal text-muted"> · ד״ה {h.dibur}</span>}
                  </figcaption>
                  <blockquote className="mt-1 border-s-2 border-line ps-3 font-serif leading-relaxed">{h.quote || <span className="text-sm text-muted">(בלי ציטוט — ראו במקור)</span>}</blockquote>
                  {h.sourceRef && <p className="mt-0.5 text-xs text-muted" dir="ltr">{h.sourceRef}</p>}
                  {h.sourceRef && <FullQuote refKey={h.sourceRef} />}
                </figure>
              ))}
            </div>
          ))}
        </div>
      </section>
      {history.length > 0 && (
        <details className="lv3 mt-6 rounded-2xl border border-line bg-surface p-4 text-sm" data-dispute-history>
          <summary className="cursor-pointer font-semibold">היסטוריית שינויים ({history.length})</summary>
          <ul className="mt-2 space-y-1">
            {history.map((h) => (
              <li key={h.at.getTime()}>
                <time dateTime={h.at.toISOString()}>{h.at.toLocaleDateString("he-IL", { dateStyle: "medium" })}</time> · {HISTORY_LABEL[h.action]}
              </li>
            ))}
          </ul>
        </details>
      )}
      <section aria-labelledby="dera" className="lv3 mt-6 rounded-3xl border border-line bg-surface p-5">
        <h2 id="dera" className="font-serif text-2xl font-bold">
          לפי הדורות
        </h2>
        <ol className="mt-3 space-y-2 border-s-2 border-gold/50 ps-4">
          {eraTimeline(d).map((g) => (
            <li key={g.era}>
              <p className="text-sm font-semibold text-gold">{ERA_LABELS[g.era as Era] ?? g.era}</p>
              <p className="flex flex-wrap gap-2">
                {g.holders.map((h) => (
                  <Link key={h.slug} href={`/commentators/${encodeURIComponent(h.slug)}`} className="rounded-lg border px-3 py-0.5 text-sm hover:underline" style={{ borderColor: positionColor(h.position) }}>
                    {h.nameHe} <span className="text-xs text-muted">· {h.label}</span>
                  </Link>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="dq" className="lv3 mt-6 rounded-3xl border border-line bg-surface p-5">
        <h2 id="dq" className="font-serif text-2xl font-bold">
          שאלות לדיון בחברותא
        </h2>
        <ol className="mt-2 list-decimal space-y-1.5 ps-6 leading-relaxed">
          {questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </section>
      {similar.length > 0 && (
        <section aria-labelledby="ds" className="mt-6">
          <h2 id="ds" className="font-serif text-2xl font-bold">
            מחלוקות דומות
          </h2>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {similar.map((s) => (
              <li key={s.id}>
                <Link href={`/disputes/${encodeURIComponent(s.id)}`} className="press block h-full rounded-2xl border border-line bg-surface p-3 hover:border-accent">
                  <b className="font-serif">{s.topic}</b>
                  <span className="block text-xs text-muted">
                    {s.heRef} · {s.positions.map((p) => p.holders.map((h) => h.nameHe).join(", ")).join(" ⟷ ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {d.credit && (
        <p className="mt-6 text-center text-sm text-muted" data-dispute-credit>
          המחלוקת הוצעה על ידי <b className="text-ink">{d.credit}</b> ואושרה בעריכה.{" "}
          <Link href="/credits" className="underline">
            לכל התורמים
          </Link>
        </p>
      )}
      {d.halakha && <HalakhaSeal text={d.halakha} />}
      <nav aria-label="מחלוקת קודמת והבאה" className="mt-8 flex justify-between gap-2 text-sm">
        {prev ? (
          <Link href={`/disputes/${encodeURIComponent(prev.id)}`} className="press rounded-lg border border-line px-4 py-1.5 hover:border-accent">
            הקודמת: {prev.topic}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/disputes/${encodeURIComponent(next.id)}`} className="press rounded-lg border border-line px-4 py-1.5 hover:border-accent">
            הבאה: {next.topic}
          </Link>
        )}
      </nav>
      <ReportError disputeId={d.id} />
    </main>
  );
}
