import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getAllDisputes } from "@/lib/disputes-server";
import { agreementChains, commentatorStats, DISPUTE_DOMAINS, disputeDomain, pairStats, tagCounts } from "@/lib/dispute-extras";
import DisputeNetwork from "@/components/disputes/DisputeNetwork";
import { CORPUS_LABELS, type Corpus } from "@/lib/catalog";

export const metadata: Metadata = { openGraph: { images: [ogPage("/disputes/stats")] }, title: "מספרים במפת המחלוקות", description: "מי חולק על מי: מטריצת הסכמה בין מפרשים, המפרשים החולקים ביותר, והתפלגות המחלוקות לפי תחום." };
export const revalidate = 600;

export default async function DisputeStatsPage() {
  await perRequest();
  const all = await getAllDisputes();
  const pairs = pairStats(all);
  const people = commentatorStats(all);
  const top = people.slice(0, 10);
  const matrixPeople = people.slice(0, 8);
  const pairOf = (a: string, b: string) => pairs.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
  const byCorpus = Object.entries(
    all.reduce<Record<string, number>>((m, d) => ((m[d.corpus] = (m[d.corpus] ?? 0) + 1), m), {}),
  ).sort((a, b) => b[1] - a[1]);
  const maxCorpus = Math.max(1, ...byCorpus.map(([, n]) => n));
  const most = pairs.filter((p) => p.disagree).sort((a, b) => b.disagree - a.disagree)[0];
  const positions = all.reduce((n, d) => n + d.positions.length, 0);
  const withHalakha = all.filter((d) => d.halakha).length;
  const chains = agreementChains(pairs);
  const tags = tagCounts(all);
  const domains = DISPUTE_DOMAINS.map((dm) => ({ dm, n: all.filter((d) => disputeDomain(d) === dm).length }));

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/disputes", label: "מפת המחלוקות" }, { label: "מספרים" }]} />
      <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">מפת המחלוקות במספרים</h1>

      <section aria-label="סיכום" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [all.length, "מחלוקות"],
          [people.length, "מפרשים"],
          [all.length ? (positions / all.length).toFixed(1) : "0", "שיטות בממוצע"],
          [`${all.length ? Math.round((withHalakha / all.length) * 100) : 0}%`, "עם הכרעה להלכה"],
        ].map(([v, l]) => (
          <div key={String(l)} className="rounded-3xl border border-line bg-surface p-4 text-center">
            <p className="font-serif text-3xl font-bold">{v}</p>
            <p className="text-sm text-muted">{l}</p>
          </div>
        ))}
      </section>
      {most && (
        <p className="mt-4 rounded-2xl bg-accent-soft/60 px-4 py-2">
          הזוג החלוק ביותר: <b>{most.aHe}</b> ו<b>{most.bHe}</b> — {most.disagree} מחלוקות{" "}
          <Link href={`/disputes?a=${encodeURIComponent(most.a)}&b=${encodeURIComponent(most.b)}`} className="text-accent underline">
            להשוואה ←
          </Link>
        </p>
      )}

      <DisputeNetwork all={all} />

      {chains.length > 0 && (
        <section aria-labelledby="chains" className="mt-10" data-chains>
          <h2 id="chains" className="font-serif text-2xl font-bold">
            מי הולך בשיטת מי
          </h2>
          <p className="mt-1 text-sm text-muted">קבוצות מפרשים שנמצאים שוב ושוב באותה שיטה (לפחות פעמיים, ויותר מפעמים שהם חלוקים).</p>
          <ul className="mt-3 space-y-2">
            {chains.map((c, i) => (
              <li key={i} className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface px-4 py-2">
                {c.members.map((m, j) => (
                  <span key={m.slug} className="flex items-center gap-1.5">
                    {j > 0 && <span aria-hidden className="text-muted">—</span>}
                    <Link href={`/commentators/${encodeURIComponent(m.slug)}`} className="font-serif font-semibold hover:text-gold">
                      {m.nameHe}
                    </Link>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="domains" className="mt-10" data-domains>
        <h2 id="domains" className="font-serif text-2xl font-bold">
          תחומים ונושאים
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {domains.map(({ dm, n }) => (
            <Link key={dm} href={`/disputes?domain=${encodeURIComponent(dm)}`} className="press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent">
              {dm} <b>{n}</b>
            </Link>
          ))}
        </div>
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map(({ tag, count }) => (
              <Link key={tag} href={`/disputes?tag=${encodeURIComponent(tag)}`} className="press rounded-lg bg-surface-2 px-3 py-1 text-sm hover:text-gold">
                #{tag} <span className="text-muted">{count}</span>
              </Link>
            ))}
          </div>
        )}
        <p className="mt-2 text-xs text-muted">התחום והנושא נגזרים אוטומטית ממילות המפתח בנושא ובשאלה — לא תיוג עריכתי של כל מחלוקת.</p>
      </section>

      <section aria-labelledby="lead" className="mt-8">
        <h2 id="lead" className="font-serif text-2xl font-bold">
          המפרשים הפעילים ביותר במפה
        </h2>
        <table className="mt-3 w-full text-sm">
          <caption className="sr-only">מפרשים לפי מספר מחלוקות</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 text-start">#</th>
              <th scope="col" className="py-1 text-start">מפרש</th>
              <th scope="col" className="py-1 text-start">מחלוקות</th>
              <th scope="col" className="py-1 text-start">חולק על</th>
              <th scope="col" className="py-1 text-start">שיטה יחידאה</th>
            </tr>
          </thead>
          <tbody>
            {top.map((c, i) => (
              <tr key={c.slug} className="border-t border-line">
                <td className="py-1.5">{i + 1}</td>
                <td className="py-1.5">
                  <Link href={`/commentators/${encodeURIComponent(c.slug)}`} className="font-semibold hover:text-accent hover:underline">
                    {c.nameHe}
                  </Link>
                </td>
                <td className="py-1.5">{c.disputes}</td>
                <td className="py-1.5">{c.opponents} מפרשים</td>
                <td className="py-1.5">{c.alone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {matrixPeople.length > 1 && (
        <section aria-labelledby="mx" className="mt-8">
          <h2 id="mx" className="font-serif text-2xl font-bold">
            מטריצת הסכמה
          </h2>
          <p className="text-sm text-muted">בכל תא: באחוז כמה מהמחלוקות המשותפות הם באותה שיטה (ובסוגריים — כמה מחלוקות משותפות). ריק = לא נפגשו במפה.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="text-sm">
              <caption className="sr-only">אחוז הסכמה בין זוגות מפרשים</caption>
              <thead>
                <tr>
                  <td />
                  {matrixPeople.map((c) => (
                    <th key={c.slug} scope="col" className="px-2 py-1 text-xs font-semibold">
                      {c.nameHe}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixPeople.map((r) => (
                  <tr key={r.slug}>
                    <th scope="row" className="whitespace-nowrap px-2 py-1 text-start text-xs font-semibold">
                      {r.nameHe}
                    </th>
                    {matrixPeople.map((c) => {
                      if (c.slug === r.slug) return <td key={c.slug} className="border border-line bg-surface-2 px-2 py-1 text-center text-muted">—</td>;
                      const p = pairOf(r.slug, c.slug);
                      if (!p) return <td key={c.slug} className="border border-line px-2 py-1" />;
                      const agree = Math.round(((p.together - p.disagree) / p.together) * 100);
                      return (
                        <td key={c.slug} className="border border-line px-2 py-1 text-center" style={{ background: `color-mix(in srgb, var(--pos-${agree >= 50 ? "c" : "b"}) ${Math.round(Math.abs(agree - 50) * 0.4)}%, transparent)` }}>
                          <Link href={`/disputes?a=${encodeURIComponent(r.slug)}&b=${encodeURIComponent(c.slug)}`} className="block hover:underline" title={`${r.nameHe} ו${c.nameHe}`}>
                            {agree}% <span className="text-sm opacity-90">({p.together})</span>
                          </Link>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="bc" className="mt-8">
        <h2 id="bc" className="font-serif text-2xl font-bold">
          לפי תחום
        </h2>
        <ul className="mt-3 space-y-2">
          {byCorpus.map(([c, n]) => (
            <li key={c} className="flex items-center gap-3">
              <span className="w-28 shrink-0 text-sm">{CORPUS_LABELS[c as Corpus] ?? c}</span>
              <span className="h-4 rounded-full bg-gold" style={{ width: `${(n / maxCorpus) * 70}%` }} aria-hidden />
              <span className="text-sm text-muted">{n}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
