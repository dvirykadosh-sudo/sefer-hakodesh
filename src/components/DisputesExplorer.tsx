"use client";

import { createLocalStore } from "@/lib/local-store";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CORPUS_LABELS, type Corpus } from "@/lib/catalog";
import { disputeCommentators, positionColor, type DisputeDTO, type PositionDTO } from "@/lib/disputes";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { DisputeCard } from "@/components/study/DepthPanel";
import Avatar from "@/components/fun/Avatar";
import { itemOfDay } from "@/lib/extras";
import { normalizeForMatch } from "@/lib/disputes";

/** זוגות מפרשים שמורים להשוואה מהירה */
const favPairsStore = createLocalStore<string[]>("sefer:fav-pairs", [], (raw) => (Array.isArray(raw) ? (raw as string[]) : []));
import { copyText } from "@/lib/toast";
import { DISPUTE_DOMAINS, disputeDomain, disputeOfWeek, disputeTags, tagCounts, type DisputeDomain } from "@/lib/dispute-extras";
import { weeklyReminderStore } from "@/components/disputes/WeeklyDispute";

const CORPORA: Corpus[] = ["TANAKH", "MISHNAH", "BAVLI", "YERUSHALMI", "TOSEFTA", "MIDRASH", "HALAKHA"];

const PRESETS: [string, string][] = [
  ["Rashi", "Tosafot"],
  ["Rashi", "Ramban"],
  ["Rashi", "Ibn Ezra"],
  ["Rashbam", "Ibn Ezra"],
  ["Bartenura", "Rambam"],
];

interface Props {
  disputes: DisputeDTO[];
  initialA?: string;
  initialB?: string;
  initialCorpus?: string;
  /** "מחלוקת היום" שנקבעה ידנית על ידי עורך */
  featuredId?: string | null;
  initialDomain?: string;
  initialTag?: string;
}

function positionOf(d: DisputeDTO, slug: string): { pos: PositionDTO; index: number } | null {
  const index = d.positions.findIndex((p) => p.holders.some((h) => h.slug === slug));
  return index === -1 ? null : { pos: d.positions[index], index };
}

export default function DisputesExplorer({ disputes, initialA, initialB, initialCorpus, featuredId, initialDomain, initialTag }: Props) {
  const [domain, setDomain] = useState<DisputeDomain | "ALL">(DISPUTE_DOMAINS.includes(initialDomain as DisputeDomain) ? (initialDomain as DisputeDomain) : "ALL");
  const [tag, setTag] = useState(initialTag ?? "");
  const tags = useMemo(() => tagCounts(disputes), [disputes]);
  const weekly = useMemo(() => disputeOfWeek(disputes), [disputes]);
  const reminder = weeklyReminderStore.use();
  const [corpus, setCorpus] = useState<Corpus | "ALL">(CORPORA.includes(initialCorpus as Corpus) ? (initialCorpus as Corpus) : "ALL");
  const [book, setBook] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [a, setA] = useState(initialA ?? "");
  const favPairs = favPairsStore.use();
  const [b, setB] = useState(initialB ?? "");
  const [includeAgree, setIncludeAgree] = useState(false);
  const [onlyMany, setOnlyMany] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [sort, setSort] = useState<"book" | "positions" | "commentators" | "date">("book");
  // "חדש" — נקבע רק בדפדפן (אחרי הטעינה), כדי שהשרת והדפדפן יציגו אותו דבר בהידרציה
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);
  const isNew = (d: DisputeDTO) => !!now && !!d.createdAt && now - Date.parse(d.createdAt) < 30 * 86_400_000;
  const [extra, setExtra] = useState(0);
  const today = useMemo(() => {
    const featured = featuredId ? disputes.find((x) => x.id === featuredId) : null;
    const t = featured ?? itemOfDay(disputes);
    if (!t || !extra) return t;
    return disputes[(disputes.indexOf(t) + extra) % disputes.length];
  }, [disputes, extra, featuredId]);

  // שמירת הבחירה בכתובת לשיתוף
  useEffect(() => {
    const url = new URL(window.location.href);
    for (const [k, v] of [["a", a], ["b", b], ["corpus", corpus === "ALL" ? "" : corpus]] as const) {
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    window.history.replaceState(null, "", url);
  }, [a, b, corpus]);

  const commentators = useMemo(() => {
    const m = new Map<string, { slug: string; nameHe: string; count: number }>();
    for (const d of disputes)
      for (const c of disputeCommentators(d)) {
        const e = m.get(c.slug);
        if (e) e.count++;
        else m.set(c.slug, { ...c, count: 1 });
      }
    return [...m.values()].sort((x, y) => y.count - x.count || x.nameHe.localeCompare(y.nameHe, "he"));
  }, [disputes]);
  const nameOf = (slug: string) => commentators.find((c) => c.slug === slug)?.nameHe ?? slug;

  const books = useMemo(() => {
    const m = new Map<string, string>();
    for (const d of disputes) if (corpus === "ALL" || d.corpus === corpus) m.set(d.book, d.bookHe);
    return [...m];
  }, [disputes, corpus]);

  const filtered = useMemo(() => {
    const q = query.trim();
    return disputes.filter((d) => {
      if (corpus !== "ALL" && d.corpus !== corpus) return false;
      if (book !== "ALL" && d.book !== book) return false;
      if (onlyMany && d.positions.length < 3) return false;
      if (onlyOpen && d.halakha) return false;
      if (domain !== "ALL" && disputeDomain(d) !== domain) return false;
      if (tag && !disputeTags(d).includes(tag)) return false;
      if (q) {
        // גם בציטוטים, בדיבור המתחיל ובשמות המפרשים — בלי ניקוד וגרשיים
        const nq = normalizeForMatch(q);
        const fields = [d.topic, d.question, d.nafkaMina, d.heRef, d.halakha ?? "", ...d.positions.flatMap((p) => [p.label, p.summary, ...p.holders.flatMap((h) => [h.nameHe, h.quote ?? "", h.dibur ?? ""])])];
        if (!fields.some((t) => normalizeForMatch(t).includes(nq))) return false;
      }
      return true;
    });
  }, [disputes, corpus, book, query, onlyMany, onlyOpen, domain, tag]);

  const sorted = useMemo(() => {
    if (sort === "book") return filtered;
    if (sort === "date") return [...filtered].sort((x, y) => (y.createdAt ?? "").localeCompare(x.createdAt ?? ""));
    const key = (d: DisputeDTO) => (sort === "positions" ? d.positions.length : disputeCommentators(d).length);
    return [...filtered].sort((x, y) => key(y) - key(x));
  }, [filtered, sort]);

  const comparing = Boolean(a && b && a !== b);
  const pairs = useMemo(() => {
    if (!comparing) return [];
    return filtered
      .map((d) => ({ d, pa: positionOf(d, a), pb: positionOf(d, b) }))
      .filter((x) => x.pa && x.pb && (includeAgree || x.pa.index !== x.pb.index));
  }, [filtered, comparing, a, b, includeAgree]);
  /** כמה פעמים השניים מופיעים יחד, ובכמה מהן באותה שיטה */
  const pairAgree = useMemo(() => {
    if (!comparing) return null;
    const both = filtered.map((d) => ({ pa: positionOf(d, a), pb: positionOf(d, b) })).filter((x) => x.pa && x.pb);
    const same = both.filter((x) => x.pa!.index === x.pb!.index).length;
    return { together: both.length, same };
  }, [filtered, comparing, a, b]);

  const select = (value: string, set: (v: string) => void, label: string) => (
    <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted">
      {label}
      <select value={value} onChange={(e) => set(e.target.value)} className="w-full min-w-0 rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent">
        <option value="">— בחרו מפרש —</option>
        {commentators.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.nameHe} ({c.count})
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="disputes-grid grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="no-print min-w-0 space-y-5 lg:sticky lg:top-20 lg:self-start">
        <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-3 font-semibold">🔍 סינון</h2>
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", ...CORPORA.filter((c) => disputes.some((d) => d.corpus === c))] as const).map((c) => (
              <button
                key={c}
                onClick={() => {
                  setCorpus(c);
                  setBook("ALL");
                }}
                className={`press rounded-full border-2 px-3 py-1 text-xs transition ${corpus === c ? "border-transparent bg-gradient-to-l from-bavli to-yerushalmi font-semibold text-white shadow" : "border-line text-muted hover:-translate-y-0.5 hover:text-ink"}`}
              >
                {c === "ALL" ? "הכל" : CORPUS_LABELS[c]}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="תחום" data-domain-filter>
            {(["ALL", ...DISPUTE_DOMAINS] as const).map((dm) => (
              <button key={dm} type="button" aria-pressed={domain === dm} onClick={() => setDomain(dm)} className={`press rounded-full border-2 px-3 py-1 text-xs transition ${domain === dm ? "border-accent bg-accent-soft font-semibold" : "border-line text-muted hover:text-ink"}`}>
                {dm === "ALL" ? "כל התחומים" : dm}
              </button>
            ))}
          </div>
          {tags.length > 0 && (
            <select value={tag} onChange={(e) => setTag(e.target.value)} className="mt-3 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent" aria-label="נושא" data-tag-filter>
              <option value="">כל הנושאים</option>
              {tags.map((t) => (
                <option key={t.tag} value={t.tag}>
                  {t.tag} ({t.count})
                </option>
              ))}
            </select>
          )}
          <select value={book} onChange={(e) => setBook(e.target.value)} className="mt-3 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent" aria-label="ספר">
            <option value="ALL">כל הספרים</option>
            {books.map(([en, he]) => (
              <option key={en} value={en}>
                {he}
              </option>
            ))}
          </select>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="חיפוש בנושא, בשיטות, בציטוטים ובשמות…"
            aria-label="חיפוש במחלוקות"
            className="mt-3 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <div className="mt-3 space-y-1 text-xs text-muted">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={onlyMany} onChange={(e) => setOnlyMany(e.target.checked)} className="accent-[var(--color-accent)]" />
              רק מחלוקות עם 3 שיטות ויותר
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} className="accent-[var(--color-accent)]" />
              רק מחלוקות בלי הכרעה להלכה
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-xs text-muted">
            מיון
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="flex-1 rounded-lg border border-line bg-bg px-2 py-1.5 text-sm text-ink outline-none focus:border-accent">
              <option value="book">לפי ספר ומקום</option>
              <option value="positions">הכי הרבה שיטות</option>
              <option value="commentators">הכי הרבה מפרשים</option>
              <option value="date">החדשות ביותר</option>
            </select>
          </label>
          <button type="button" onClick={() => window.print()} className="press mt-3 block w-full rounded-full border border-line py-1.5 text-center text-xs font-semibold text-muted hover:text-ink" data-disputes-print>
            🖨️ הדפסת המחלוקות המסוננות
          </button>
          <a href="/random?dispute=1" className="press mt-3 block rounded-full border border-gold/50 py-1.5 text-center text-xs font-semibold text-gold hover:bg-accent-soft">
            🎲 מחלוקת אקראית
          </a>
        </section>

        <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-1 font-semibold">🥊 השוואת זוג מפרשים</h2>
          <p className="mb-3 text-xs text-muted">היכן שני מפרשים מחזיקים בשיטות שונות</p>
          <div className="flex gap-2">
            {select(a, setA, "מפרש א׳")}
            <button onClick={() => { setA(b); setB(a); }} className="press mt-5 self-center rounded-full px-1.5 text-lg text-muted transition hover:rotate-180 hover:text-ink" title="החלפה" aria-label="החלפת המפרשים">
              ⇄
            </button>
            {select(b, setB, "מפרש ב׳")}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map(([x, y]) => (
              <button
                key={`${x}-${y}`}
                onClick={() => {
                  setA(x);
                  setB(y);
                }}
                className={`press rounded-full border-2 px-2.5 py-1 text-xs transition ${a === x && b === y ? "border-accent bg-accent-soft font-semibold text-accent" : "border-line text-muted hover:-translate-y-0.5 hover:text-ink"}`}
              >
                {nameOf(x)} ↔ {nameOf(y)}
              </button>
            ))}
          </div>
          {(favPairs.length > 0 || (a && b)) && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5" data-fav-pairs>
              {favPairs.map((pk) => {
                const [x, y] = pk.split("|");
                return (
                  <span key={pk} className="inline-flex items-center rounded-full border-2 border-gold/50 text-xs">
                    <button type="button" onClick={() => (setA(x), setB(y))} className="py-1 ps-2.5 pe-1">
                      ★ {nameOf(x)} ↔ {nameOf(y)}
                    </button>
                    <button type="button" onClick={() => favPairsStore.set((l) => l.filter((z) => z !== pk))} aria-label={`הסרת הזוג ${nameOf(x)} ו${nameOf(y)} מהמועדפים`} className="px-1.5 text-muted">
                      ✕
                    </button>
                  </span>
                );
              })}
              {a && b && !favPairs.includes(`${a}|${b}`) && (
                <button type="button" onClick={() => favPairsStore.set((l) => [...l.filter((z) => z !== `${b}|${a}`), `${a}|${b}`].slice(-12))} className="press rounded-full border-2 border-dashed border-line px-2.5 py-1 text-xs text-muted hover:text-ink">
                  ☆ שמירת הזוג
                </button>
              )}
            </div>
          )}
          <label className="mt-3 flex items-center gap-2 text-xs text-muted">
            <input type="checkbox" checked={includeAgree} onChange={(e) => setIncludeAgree(e.target.checked)} />
            הצג גם מקומות שבהם הם מסכימים
          </label>
          {(a || b) && (
            <button onClick={() => { setA(""); setB(""); }} className="mt-2 text-xs text-accent hover:underline">
              ניקוי ההשוואה
            </button>
          )}
        </section>

        <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="mb-3 font-semibold">👥 מפרשים במפה</h2>
          <div className="flex flex-wrap gap-1.5">
            {commentators.map((c) => (
              <button
                key={c.slug}
                onClick={() => (!a ? setA(c.slug) : c.slug !== a ? setB(c.slug) : setA(""))}
                className={`press inline-flex items-center gap-1 rounded-full border-2 py-0.5 pe-2 ps-0.5 text-xs transition hover:-translate-y-0.5 ${c.slug === a || c.slug === b ? "border-accent bg-accent-soft text-accent" : "border-line hover:border-accent"}`}
              >
                <Avatar name={c.nameHe} colorKey={c.slug} size="sm" />
                {c.nameHe} <span className="text-muted">{c.count}</span>
              </button>
            ))}
          </div>
        </section>
      </aside>

      <section>
        {comparing ? (
          <>
            <p className="mb-4 text-sm text-muted" aria-live="polite">
              {pairs.length === 0
                ? `לא נמצאו מחלוקות ממופות בין ${nameOf(a)} ל${nameOf(b)} בסינון הנוכחי.`
                : `${pairs.length} ${includeAgree ? "מקומות" : "מחלוקות"} שבהם ${nameOf(a)} ו${nameOf(b)} ${includeAgree ? "מופיעים יחד" : "חלוקים"}`}
            </p>
            {pairAgree && pairAgree.together > 0 && (
              <div className="mb-4 rounded-2xl border border-line bg-surface p-3" data-pair-agree>
                <p className="text-sm">
                  מופיעים יחד {pairAgree.together === 1 ? <>במחלוקת <b>אחת</b></> : <>ב-<b>{pairAgree.together}</b> מחלוקות</>} · באותה שיטה ב-<b>{pairAgree.same}</b> ·{" "}
                  <b className="text-gold">{Math.round((pairAgree.same / pairAgree.together) * 100)}% הסכמה</b>
                </p>
                <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <div style={{ width: `${(pairAgree.same / pairAgree.together) * 100}%`, background: "var(--pos-c)" }} />
                  <div style={{ width: `${100 - (pairAgree.same / pairAgree.together) * 100}%`, background: "var(--pos-b)" }} />
                </div>
              </div>
            )}
            <div className="space-y-4">
              {pairs.map(({ d, pa, pb }, idx) => {
                const side = (slug: string, x: { pos: PositionDTO; index: number }) => {
                  const h = x.pos.holders.find((hh) => hh.slug === slug)!;
                  return (
                    <div className="h-full rounded-2xl border-2 p-4" style={{ borderColor: `color-mix(in oklab, ${positionColor(x.index)} 45%, transparent)`, background: `color-mix(in oklab, ${positionColor(x.index)} 7%, var(--surface))` }}>
                      <p className="flex items-center gap-2 text-sm font-bold">
                        <Avatar name={h.nameHe} colorKey={h.slug} />
                        {h.nameHe}
                        <span className="rounded-full px-2 py-0.5 text-[11px] text-bg" style={{ background: positionColor(x.index) }}>{x.pos.label}</span>
                      </p>
                      <p className="mt-1 text-sm">{x.pos.summary}</p>
                      <blockquote className="mt-2 border-s-2 border-line ps-3 text-xs leading-relaxed text-muted">{h.quote}</blockquote>
                    </div>
                  );
                };
                return (
                  <article key={d.id} className="candy animate-pop overflow-hidden rounded-3xl border border-line bg-surface shadow-sm" style={{ ["--i" as string]: idx }}>
                    <header className="flex flex-wrap items-start justify-between gap-2 px-4 pb-3 pt-5">
                      <div>
                        <h3 className="font-serif text-lg font-bold">{d.topic}</h3>
                        <p className="text-sm text-muted">{d.question}</p>
                      </div>
                      <Link href={studyHref(`${d.ref}.${d.segment}`)} className="press shrink-0 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent transition hover:-translate-x-0.5">
                        {heRefFromUrl(d.ref)} ←
                      </Link>
                    </header>
                    <div className="relative grid gap-3 px-3 pb-3 sm:grid-cols-2">
                      <div>{side(a, pa!)}</div>
                      <div>{side(b, pb!)}</div>
                      {pa!.index !== pb!.index && (
                        <span aria-hidden className="absolute left-1/2 top-1/2 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-surface bg-gradient-to-br from-bavli to-yerushalmi text-xs font-black text-white shadow-md sm:flex">
                          VS
                        </span>
                      )}
                    </div>
                    <footer className="border-t border-dashed border-line bg-gradient-to-l from-accent-soft/70 to-transparent px-4 py-3 text-sm">
                      💡 <span className="font-bold text-accent">נפקא מינה: </span>
                      {d.nafkaMina}
                    </footer>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {weekly && corpus === "ALL" && book === "ALL" && !query && !a && domain === "ALL" && !tag && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-gold/50 bg-accent-soft/50 px-4 py-3" data-dispute-week>
                <Link href={`/disputes/${encodeURIComponent(weekly.id)}`} className="min-w-0 hover:underline">
                  <span className="text-xs font-semibold text-gold">📅 מחלוקת השבוע</span>
                  <span className="block font-serif text-lg font-bold">{weekly.topic}</span>
                  <span className="block truncate text-xs text-muted">{weekly.heRef} · {weekly.question}</span>
                </Link>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input type="checkbox" checked={reminder.on} onChange={(e) => weeklyReminderStore.set({ on: e.target.checked, lastWeek: reminder.lastWeek })} className="accent-[var(--color-accent)]" data-week-reminder />
                  תזכורת שבועית
                </label>
              </div>
            )}
            {today && corpus === "ALL" && book === "ALL" && !query && !a && (
              <div className="mb-6">
                <Link href={`/disputes/${encodeURIComponent(today.id)}`} className="sefer-frame lift block rounded-sm p-5">
                  <p className="text-xs font-semibold text-gold">✦ {extra ? "ועוד מחלוקת" : "מחלוקת היום"} · {today.heRef}</p>
                  <p className="mt-1 font-serif text-xl font-bold">{today.topic}</p>
                  <p className="mt-1 text-sm text-muted">{today.question}</p>
                  <p className="mt-2 text-xs text-muted">{today.positions.map((p) => p.holders.map((h) => h.nameHe).join(", ")).join("  ⟷  ")}</p>
                </Link>
                {disputes.length > 1 && (
                  <button type="button" onClick={() => setExtra((x) => (x + 1) % disputes.length)} className="press mt-2 rounded-full border border-gold/50 px-3 py-1 text-xs font-semibold text-gold hover:bg-accent-soft">
                    ↻ עוד אחת
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    const url = `${location.origin}/disputes/${encodeURIComponent(today.id)}`;
                    const text = `${today.topic} — ${today.heRef}`;
                    if (navigator.share) {
                      try {
                        await navigator.share({ title: "מחלוקת היום", text, url });
                        return;
                      } catch {
                        /* בוטל — נופלים להעתקה */
                      }
                    }
                    copyText(`${text}\n${url}`, "הקישור למחלוקת הועתק");
                  }}
                  className="press ms-2 mt-2 rounded-full border border-gold/50 px-3 py-1 text-xs font-semibold text-gold hover:bg-accent-soft"
                >
                  ↗ שיתוף
                </button>
              </div>
            )}
            <p className="mb-4 text-sm text-muted" aria-live="polite">
              {filtered.length} מחלוקות{a && !b ? ` · בחרו מפרש שני להשוואה עם ${nameOf(a)}` : ""}
            </p>
            {filtered.length === 0 && (
              <div className="animate-pop rounded-3xl border-2 border-dashed border-line p-10 text-center text-muted">
                <p className="mb-2 text-4xl">🔭</p>
                {disputes.length === 0 ? "מסד הנתונים ריק. הריצו npm run db:setup כדי לטעון את המחלוקות המוכנות מראש." : "אין מחלוקות התואמות לסינון."}
              </div>
            )}
            <div className="space-y-8">
              {groupByRef(sorted.filter((d) => !a || disputeCommentators(d).some((c) => c.slug === a))).map(([ref, list]) => (
                <div key={ref}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
                      <span className="h-3 w-3 rounded-full bg-gradient-to-br from-bavli to-yerushalmi" />
                      {heRefFromUrl(ref)}
                    </h2>
                    <Link href={studyHref(ref)} className="text-sm font-semibold text-accent hover:underline">
                      ללימוד ←
                    </Link>
                  </div>
                  <div className="grid gap-5 xl:grid-cols-2">
                    {list.map((d, i) => (
                      <div key={d.id}>
                        <DisputeCard dispute={d} index={i} />
                        <div className="mt-1.5 flex flex-wrap gap-3 text-xs">
                          {isNew(d) && <span className="rounded-full bg-accent px-2 font-bold text-bg">🆕 חדש</span>}
                          <Link href={`/disputes/${encodeURIComponent(d.id)}`} className="font-semibold text-accent hover:underline">
                            📜 דף המחלוקת: שאלות לדיון, מחלוקות דומות, הערה אישית ←
                          </Link>
                          <button
                            type="button"
                            onClick={() => copyText(`${location.origin}/disputes/${encodeURIComponent(d.id)}`, "הקישור למחלוקת הועתק")}
                            className="text-muted hover:text-gold"
                          >
                            🔗 העתקת קישור
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function groupByRef(list: DisputeDTO[]): [string, DisputeDTO[]][] {
  const m = new Map<string, DisputeDTO[]>();
  for (const d of list) {
    const arr = m.get(d.ref) ?? [];
    arr.push(d);
    m.set(d.ref, arr);
  }
  return [...m];
}
