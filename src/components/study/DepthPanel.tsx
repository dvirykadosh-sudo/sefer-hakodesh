"use client";

import { Grip, toNotebook } from "./NotebookDrop";
import { countOf } from "@/lib/count";
import { loadQuote } from "@/lib/quote-cache";
import { guideFor } from "@/data/dispute-guides";
import { disputeHalakhaLinks } from "@/lib/dispute-extras";
import Icon from "@/components/ui/Icon";
import { copyText, toast } from "@/lib/toast";
import { highlightMatches, renderShareImage, shareOrDownload, speakSequence, ttsSupported } from "@/lib/browser-tools";
import { avatarInitials, commentatorRun, contentWords, glossify, decipherComment, commentLang } from "@/lib/reading-tools";
import { eraAllowed, LangBadge } from "./SourceText";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CommentEntry, CommentatorGroup, CommentatorSummary, PendingGroup, StudyText } from "@/lib/sefaria";
import { sefariaSiteUrl, stripHtml } from "@/lib/text-utils";
import { APPROX_YEARS, ERA_LABELS, type Era } from "@/lib/commentators";
import { arrangeGroups, commentPrefsStore, depthTabStore, highlightKeywords, keywordsOf, lengthLabel, markCommentRead, readCommentsStore, stripNikud } from "@/lib/study-extras";
import { downloadText } from "@/lib/browser-tools";
import { normalizeHebrew } from "@/lib/text-utils";
import { positionColor, type DisputeDTO, type HolderDTO } from "@/lib/disputes";
import Avatar, { avatarColor } from "@/components/fun/Avatar";
import CommentVersions from "./CommentVersions";
import { FULL_NAME } from "@/data/motifs";
import { addToSheet, settingsStore } from "@/lib/reader";
import ConnectionsPanel from "./ConnectionsPanel";
import DisputeTree from "@/components/disputes/DisputeTree";
import Link from "next/link";
import { studyHref } from "@/lib/refs";
import AuthorCard from "./AuthorCard";
import { CommentLinks, CompareCommentators, floatComment, NextFromSame } from "./CommentTools";
import { centuryLabel, centuryOf } from "@/lib/study-maps";

export type DepthTab = "map" | "all" | "links";
type Tab = DepthTab;
/** אירוע שפותח את חלונית העומק על קטע ולשונית מסוימים (מתגיות הקטע בטקסט) */
export const OPEN_DEPTH_EVENT = "sefer:open-depth";
export type OpenDepthDetail = { n: number; tab: DepthTab };

interface Props {
  text: StudyText;
  segment: number;
  disputes: DisputeDTO[];
  onSelectSegment: (n: number) => void;
  /** טקסטי הפירושים עדיין בדרך (הזרמה) */
  commentaryLoading?: boolean;
  /** הלשונית הפתוחה בהרכבה (בגיליון בטלפון) */
  initialTab?: Tab;
}

export default function DepthPanel({ text, segment, disputes, onSelectSegment, commentaryLoading, initialTab = "map" }: Props) {
  const [tab, setTabState] = useState<Tab>(initialTab);
  // הלשונית האחרונה נזכרת בין קטעים ופרקים (נקראת אחרי ההרכבה — בלי אי-התאמת hydration)
  useEffect(() => {
    const saved = depthTabStore.get();
    // קישור ישיר לפירוש (#c-…) פותח את לשונית המפרשים
    if (location.hash.startsWith("#c-")) setTabState("all");
    else if (saved && initialTab === "map") setTabState(saved);
  }, [initialTab]);
  const setTab = useCallback((t: Tab) => {
    setTabState(t);
    depthTabStore.set(t);
  }, []);
  useEffect(() => {
    const on = (e: Event) => setTabState((e as CustomEvent<OpenDepthDetail>).detail.tab);
    window.addEventListener(OPEN_DEPTH_EVENT, on);
    return () => window.removeEventListener(OPEN_DEPTH_EVENT, on);
  }, []);
  const [linkCount, setLinkCount] = useState<number | null>(null);
  const onLinkCount = useCallback((n: number) => setLinkCount(n), []);
  const seg = text.segments.find((s) => s.n === segment);
  const segDisputes = disputes.filter((d) => d.segment === segment);
  const groups = text.commentary[segment] ?? [];
  const pending = text.pending[segment] ?? [];
  const commentCount = groups.reduce((s, g) => s + g.comments.length, 0) + pending.reduce((s, g) => s + g.refs.length, 0);
  // רשימת המפרשים עוד בדרך: לא מציגים 0
  const listPending = !!commentaryLoading && !text.commentators.length;
  const otherDisputes = disputes.filter((d) => d.segment !== segment);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-4">
        <p className="text-xs text-muted">
          קטע {seg?.label ?? segment} · {text.heTitle}
        </p>
        {seg && <p className="text-source mt-1 line-clamp-2 text-sm text-ink/80">{stripHtml(seg.html)}</p>}
        <div role="tablist" className="relative mt-3 grid grid-cols-3 rounded-2xl bg-surface-2 p-1 text-sm">
          <span
            aria-hidden
            className="absolute inset-y-1 w-[calc(33.333%-0.25rem)] rounded-md bg-bg shadow-[0_0_0_1px_var(--line)] transition-[inset-inline-start] duration-200"
            style={{ insetInlineStart: tab === "map" ? "0.25rem" : tab === "all" ? "33.333%" : "calc(66.666% - 0.25rem)" }}
          />
          {(
            [
              ["map", "⚖️", "מחלוקות", segDisputes.length],
              ["all", "💬", "מפרשים", commentCount],
              ["links", "🔗", "קשרים", tab === "links" && linkCount !== null ? linkCount : (text.connectionCounts[segment] ?? 0)],
            ] as const
          ).map(([id, icon, label, n]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`press relative z-10 flex items-center justify-center gap-1 rounded-xl py-2 text-[13px] transition-colors ${tab === id ? "font-semibold text-accent" : "text-muted hover:text-ink"}`}
            >
              <Icon name={icon} /> {label}
              <span className={`rounded-lg px-1.5 text-xs ${tab === id ? "bg-accent text-bg" : "bg-surface"}`}>{listPending && id !== "map" ? "…" : n}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto p-4">
        {tab === "map" ? (
          <>
            {segDisputes.length === 0 ? (
              <div className="animate-pop rounded-3xl border border-line p-6 text-center">
                <p className=" text-4xl" style={{ ["--dur" as string]: "4s" }}><Icon name="leaf" /></p>
                <p className="mt-2 font-medium">כאן כולם מסכימים (בינתיים)</p>
                <p className="mt-1 text-sm text-muted">אין מחלוקות ממופות בקטע זה. מצאתם מחלוקת בין המפרשים? מפו אותה — המערכת תבדוק את המקורות מול Sefaria.</p>
                <div className="mt-3 flex flex-wrap justify-center gap-3 text-sm">
                  <Link href={`/disputes/new?ref=${encodeURIComponent(text.urlRef)}&segment=${segment}`} className="press rounded-lg bg-accent px-4 py-1.5 font-semibold text-bg shadow">
                    הצעת מחלוקת לקטע
                  </Link>
                  <button onClick={() => setTab("all")} className="font-semibold text-accent hover:underline">
                    לכל המפרשים{commentCount ? ` (${commentCount})` : ""} ←
                  </button>
                </div>
                {otherDisputes.length > 0 && (
                  <div className="mt-4 border-t border-line pt-3 text-start text-sm" data-nearby-disputes>
                    <p className="font-semibold">מחלוקות קרובות בעמוד הזה:</p>
                    <ul className="mt-1 space-y-1">
                      {[...otherDisputes]
                        .sort((a, b) => Math.abs(a.segment - segment) - Math.abs(b.segment - segment))
                        .slice(0, 3)
                        .map((d) => (
                          <li key={d.id}>
                            <button type="button" onClick={() => onSelectSegment(d.segment)} className="text-start text-accent hover:underline">
                              {d.topic} <span className="text-muted">· קטע {text.segments.find((s) => s.n === d.segment)?.label ?? d.segment}</span>
                            </button>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {segDisputes.map((d, i) => (
                  <DisputeCard key={`${segment}-${d.id}`} dispute={d} text={text} index={i} />
                ))}
              </div>
            )}
            {otherDisputes.length > 0 && (
              <div className="mt-6 border-t border-line pt-4">
                <p className="mb-2 text-xs font-semibold text-muted">מחלוקות בקטעים אחרים כאן</p>
                <ul className="space-y-1">
                  {otherDisputes.map((d) => (
                    <li key={d.id}>
                      <button onClick={() => onSelectSegment(d.segment)} className="press group flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-sm transition hover:bg-surface-2" data-other-dispute>
                        <span className="min-w-0">
                          <span className="block truncate">{d.topic}</span>
                          <span className="block truncate text-xs text-muted">{d.positions.map((p) => `${p.holders.map((h) => h.nameHe).join(" ו")}: ${p.label}`).join(" ⟷ ")}</span>
                        </span>
                        <span className="shrink-0 rounded-lg bg-accent-soft px-2 text-xs text-accent transition group-hover:-translate-x-1">קטע {text.segments.find((s) => s.n === d.segment)?.label ?? d.segment} ←</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : tab === "links" ? (
          <ConnectionsPanel key={`${text.urlRef}:${segment}`} urlRef={text.urlRef} segment={segment} onCount={onLinkCount} />
        ) : commentaryLoading ? (
          <div className="space-y-3" role="status" aria-label="טוען פירושים">
            <p className="text-center text-xs text-muted">הפירושים בדרך מ-Sefaria…</p>
            {[0, 1, 2].map((i) => (
              <div key={i} className="shimmer h-20 rounded-2xl" />
            ))}
          </div>
        ) : (
          <CommentaryList
            key={`${text.urlRef}:${segment}`}
            groups={groups}
            pending={pending}
            urlRef={text.urlRef}
            segment={segment}
            commentators={text.commentators}
            heRef={`${text.heRef} · ${seg?.label ?? segment}`}
            sourceHtml={seg?.html}
            chapter={text}
            nextPending={text.pending[segment + 1]}
            onSelectSegment={onSelectSegment}
          />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// כרטיס מחלוקת
// ---------------------------------------------------------------------------

function findLiveComment(text: StudyText, segment: number, holder: HolderDTO): { entry?: CommentEntry; sourceText?: string } {
  if (holder.sourceRef) {
    const seg = text.segments.find((s) => s.ref === holder.sourceRef);
    if (seg) return { sourceText: seg.html };
  }
  const all = Object.values(text.commentary).flat();
  if (holder.sourceRef) {
    for (const g of all) {
      const hit = g.comments.find((c) => c.sourceRef === holder.sourceRef);
      if (hit) return { entry: hit };
    }
  }
  const g = (text.commentary[segment] ?? []).find((x) => x.en === holder.slug);
  if (!g) return {};
  if (holder.dibur) {
    const norm = (s: string) => s.replace(/[֑-ׇ״׳"'.]/g, "").trim();
    const hit = g.comments.find((c) => c.dibur && norm(c.dibur).startsWith(norm(holder.dibur!).slice(0, 8)));
    if (hit) return { entry: hit };
  }
  return { entry: g.comments[0] };
}

export function DisputeCard({ dispute, text, index = 0, bare = false }: { dispute: DisputeDTO; text?: StudyText; index?: number; bare?: boolean }) {
  const [active, setActive] = useState<{ pos: number; slug: string } | null>(null);
  const [shape, setShape] = useState<"cards" | "tree">("cards");
  const [collapsed, setCollapsed] = useState(false);
  const activeHolder = active ? dispute.positions[active.pos]?.holders.find((h) => h.slug === active.slug) : undefined;
  const local = activeHolder && text ? findLiveComment(text, dispute.segment, activeHolder) : {};
  // מקור שאינו בדף הנוכחי (משנה תורה, סוגיה אחרת) — נטען לפי דרישה
  const externalRef = activeHolder?.sourceRef && !local.entry && !local.sourceText ? activeHolder.sourceRef : null;
  const [external, setExternal] = useState<Record<string, { html?: string; error?: string }>>({});
  useEffect(() => {
    if (!externalRef) return;
    let alive = true;
    void loadQuote(externalRef).then((q) => alive && setExternal((m) => ({ ...m, [externalRef]: q })));
    return () => {
      alive = false;
    };
  }, [externalRef]);
  const ext = externalRef ? (external[externalRef] ?? {}) : null;
  const live: { entry?: CommentEntry; sourceText?: string } = ext?.html ? { sourceText: ext.html } : local;
  const guide = guideFor(dispute.topic);
  const halakhaLinks = disputeHalakhaLinks(dispute);
  const kws = activeHolder ? keywordsOf(`${activeHolder.quote} ${activeHolder.dibur ?? ""}`) : [];

  return (
    <article className="dispute-card animate-pop overflow-hidden rounded-xl border border-line bg-surface" style={{ ["--i" as string]: index }} data-dispute-card>
      <header className="px-4 pb-3 pt-5">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
            <Icon name="scales" /> {countOf(dispute.positions.length, "שיטות")}
            {dispute.origin === "COMMUNITY" && <span className="ms-1 font-normal text-muted">· {dispute.credit ?? "הצעת קהילה"}</span>}
          </p>
          <div role="radiogroup" aria-label="תצוגת המחלוקת" className="flex rounded-full bg-surface-2 p-0.5 text-[11px]">
            {(
              [
                ["cards", "כרטיסים"],
                ["tree", "עץ"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} role="radio" aria-checked={shape === v} onClick={() => setShape(v)} className={`rounded-lg px-2 py-0.5 transition ${shape === v ? "bg-surface font-semibold shadow-sm" : "text-muted"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {bare ? <h2 className="font-serif text-2xl font-bold">השיטות</h2> : <><h2 className="flex items-start justify-between gap-2 font-serif text-xl font-bold leading-snug">
          {dispute.topic}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "הרחבת כרטיס המחלוקת" : "כיווץ כרטיס המחלוקת"}
            className="press shrink-0 rounded-lg border border-line px-2 font-sans text-xs font-normal text-muted hover:text-ink"
            data-dispute-collapse
          >
            {collapsed ? "▾ הרחבה" : "▴ כיווץ"}
          </button>
        </h2>
        <p className="mt-2 text-sm leading-relaxed">
          <span className="font-semibold text-accent">השאלה: </span>
          {dispute.question}
        </p></>}
      </header>

      {!collapsed && shape === "tree" && <DisputeTree dispute={dispute} onPick={(pos, slug) => setActive({ pos, slug })} />}
      <div className={`relative grid gap-2 px-3 pb-3 ${dispute.positions.length > 1 ? "sm:grid-cols-2" : ""} ${shape === "tree" || collapsed ? "hidden" : ""}`}>
        {dispute.positions.map((p, i) => (
          <section
            key={p.id}
            className="border-t-[3px] bg-surface-2/60 p-3.5"
            style={{
              ["--i" as string]: i + 1,
              borderColor: positionColor(i),
            }}
          >
            <p className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-bold text-bg" style={{ background: positionColor(i) }}>
              {p.label}
            </p>
            <p className="mt-2 text-sm leading-relaxed">{p.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.holders.map((h) => {
                const on = active?.pos === i && active.slug === h.slug;
                return (
                  <button
                    key={h.slug}
                    onClick={() => setActive(on ? null : { pos: i, slug: h.slug })}
                    onPointerEnter={() => h.sourceRef && !text && void loadQuote(h.sourceRef)}
                    aria-pressed={on}
                    title="הצג ציטוט"
                    className="press group inline-flex items-center gap-1.5 rounded-full border py-0.5 pe-2.5 ps-0.5 text-xs font-bold transition hover:shadow"
                    style={{
                      borderColor: positionColor(i),
                      color: on ? "var(--bg)" : positionColor(i),
                      background: on ? positionColor(i) : "var(--surface)",
                    }}
                  >
                    <Avatar name={h.nameHe} colorKey={h.slug} size="sm" />{h.nameHe}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {!collapsed && activeHolder && active && (
        <div key={`${active.pos}-${active.slug}`} className="animate-pop mx-3 mb-3 rounded-2xl border bg-bg p-4" style={{ borderColor: positionColor(active.pos) }}>
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-bold">
              <Avatar name={activeHolder.nameHe} colorKey={activeHolder.slug} />
              {activeHolder.nameHe}
              {activeHolder.dibur && <span className="font-serif font-normal text-muted"> · ד״ה {activeHolder.dibur}</span>}
            </p>
            <button onClick={() => setActive(null)} aria-label="סגור" className="press flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink">
              ✕
            </button>
          </div>
          <p className="mt-3 text-[11px] font-semibold text-muted">תמצית השיטה</p>
          <blockquote className="mt-1 border-s-4 ps-3 text-sm leading-relaxed" style={{ borderColor: positionColor(active.pos) }}>
            {activeHolder.quote}
          </blockquote>
          {(live.entry || live.sourceText) && (
            <details className="group mt-3 text-sm" open>
              <summary className="cursor-pointer list-none font-semibold text-accent">
                <span className="inline-block transition-transform group-open:rotate-90">◂</span> הלשון המלאה מתוך המקור (Sefaria)
                {kws.length > 0 && <span className="ms-2 text-[11px] font-normal text-muted">· מילות המפתח מסומנות</span>}
              </summary>
              <div className="scrollbar-thin mt-2 max-h-64 overflow-y-auto rounded-xl bg-surface p-3 leading-relaxed">
                {live.entry ? (
                  <>
                    {live.entry.dibur && <b className="font-serif">{live.entry.dibur}. </b>}
                    <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: highlightKeywords(live.entry.bodyHtml, kws) }} />
                  </>
                ) : (
                  <span className="text-source sefaria-html" dangerouslySetInnerHTML={{ __html: highlightKeywords(live.sourceText!, kws) }} />
                )}
              </div>
            </details>
          )}
          {ext && !ext.html && (
            <p className="mt-3 text-xs text-muted">{ext.error ? `${ext.error}` : <span className="shimmer inline-block h-4 w-40 rounded" />}</p>
          )}
          {activeHolder.sourceRef && (
            <a href={sefariaSiteUrl(activeHolder.sourceRef)} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-muted underline hover:text-ink">
              <Icon name="link" /> {activeHolder.sourceRef}
            </a>
          )}
        </div>
      )}

      <footer className="space-y-2 border-t border-line bg-accent-soft px-4 py-3 text-sm">
        <p className="flex gap-2">
          <span className="text-lg leading-none"><Icon name="bulb" /></span>
          <span>
            <span className="font-bold text-accent">נפקא מינה: </span>
            {dispute.nafkaMina}
          </span>
        </p>
        {dispute.halakha && (
          <p className="flex gap-2">
            <span className="text-lg leading-none"><Icon name="scroll" /></span>
            <span>
              <span className="font-bold text-accent">להלכה: </span>
              {dispute.halakha}
            </span>
          </p>
        )}
        {halakhaLinks.length > 0 && (
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs" data-halakha-links>
            <span className="text-muted">מקור הפסק:</span>
            {halakhaLinks.map((s) => (
              <Link key={s.href} href={s.href} className="font-semibold text-accent hover:underline">{s.label}</Link>
            ))}
          </p>
        )}
        {guide && (
          <details data-kids-card>
            <summary className="cursor-pointer font-semibold text-accent">הסבר לילדים</summary>
            <p className="mt-1 leading-relaxed">{guide.kids}</p>
          </details>
        )}
        {dispute.id !== "preview" && (
          <p className="text-end text-[11px]">
            <Link href={`/disputes/new?correct=${dispute.id}`} className="text-muted hover:text-ink hover:underline">
              הצעת תיקון
            </Link>
          </p>
        )}
      </footer>
    </article>
  );
}

// ---------------------------------------------------------------------------
// כל המפרשים
// ---------------------------------------------------------------------------

type Filter = { kind: "all" } | { kind: "era"; era: Era } | { kind: "one"; en: string } | { kind: "century"; c: number };

const ERA_FILTERS: Era[] = ["RISHONIM", "ACHARONIM", "TARGUM"];

type LoadState = { status: "idle" } | { status: "loading"; names: string[] } | { status: "error"; message: string };

export function CommentaryList({
  groups: initial,
  pending: initialPending = [],
  urlRef,
  segment,
  commentators = [],
  heRef,
  sourceHtml,
  chapter,
  nextPending,
  onSelectSegment,
}: {
  heRef?: string;
  /** טקסט הקטע (להדגשת מילותיו בפירושים) */
  sourceHtml?: string;
  /** הפרק כולו — לקריאת מפרש אחד ברצף */
  chapter?: StudyText;
  /** המפרשים הממתינים של הקטע הבא — נטענים מראש ברקע */
  nextPending?: PendingGroup[];
  onSelectSegment?: (n: number) => void;
  groups: CommentatorGroup[];
  pending?: PendingGroup[];
  urlRef?: string;
  segment?: number;
  commentators?: CommentatorSummary[];
}) {
  const [filter, setFilter] = useState<Filter>({ kind: "all" });
  const [profile, setProfile] = useState<string | null>(null);
  const [sheeted, setSheeted] = useState<Set<string>>(new Set());
  const [extra, setExtra] = useState<CommentatorGroup[]>(() => (urlRef && segment ? initialPending.map((p) => commentaryCache.get(cacheKey(urlRef, segment, p.en))).filter((g): g is CommentatorGroup => !!g) : []));
  const [load, setLoad] = useState<LoadState>({ status: "idle" });
  const prefs = commentPrefsStore.use();
  const [q, setQ] = useState("");
  const [nameQ, setNameQ] = useState("");
  const [comparing, setComparing] = useState<string[] | null>(null);
  const [versionsOpen, setVersionsOpen] = useState<string | null>(null);
  const [linksOpen, setLinksOpen] = useState<string | null>(null);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [readingAll, setReadingAll] = useState<null | (() => void)>(null);
  const settings = settingsStore.use();
  const readIds = readCommentsStore.use();
  const readSet = useMemo(() => new Set(readIds), [readIds]);
  const [run, setRun] = useState<string | null>(null);
  const verseWords = useMemo(() => (settings.verseWords && sourceHtml ? contentWords(sourceHtml) : []), [settings.verseWords, sourceHtml]);
  const yearOf = useCallback((en: string) => commentators.find((c) => c.en === en)?.year ?? APPROX_YEARS[en]?.from, [commentators]);
  useEffect(() => () => readingAll?.(), [readingAll]);
  const anchorOf = (id: string) => `c-${id.replace(/[^\w-]/g, "_")}`;
  // קישור ישיר לפירוש: גוללים אליו ומדגישים
  useEffect(() => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h.startsWith("c-")) return;
    const t = setTimeout(() => {
      const el = document.getElementById(h);
      if (!el) return;
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      el.classList.add("anchor-flash");
    }, 350);
    return () => clearTimeout(t);
  }, [initial, extra]);
  const togglePref = (k: "pinned" | "hidden", en: string) =>
    commentPrefsStore.set((p) => ({ ...p, [k]: p[k].includes(en) ? p[k].filter((x) => x !== en) : [...p[k], en] }));

  // טעינה מוקדמת ברקע של שלושת המפרשים הנוספים הראשונים בקטע הבא (מעבר מהיר)
  useEffect(() => {
    if (!urlRef || !segment || !nextPending?.length) return;
    const names = nextPending.slice(0, 3).map((p) => p.en).filter((en) => !commentaryCache.has(cacheKey(urlRef, segment + 1, en)));
    if (!names.length) return;
    const t = setTimeout(() => void loadCommentary(urlRef, segment + 1, names).catch(() => {}), 2500);
    return () => clearTimeout(t);
  }, [urlRef, segment, nextPending]);
  const loadedNames = useMemo(() => new Set(extra.map((g) => g.en)), [extra]);
  const pending = useMemo(() => initialPending.filter((p) => !loadedNames.has(p.en)), [initialPending, loadedNames]);
  const groups = useMemo(
    () => [...initial, ...extra].sort((a, b) => a.order - b.order || a.he.localeCompare(b.he, "he")),
    [initial, extra],
  );

  const fetchMore = async (names: string[]) => {
    if (!urlRef || !segment || !names.length) return;
    setLoad({ status: "loading", names });
    try {
      // הרבה מפרשים: שתי בקשות במקביל, וכל קבוצה מוצגת כשהיא מגיעה. אם אחת נכשלה, השנייה נשארת
      const half = Math.ceil(names.length / 2);
      const parts = names.length > 5 ? [names.slice(0, half), names.slice(half)] : [names];
      const results = await Promise.allSettled(
        parts.map(async (p) => {
          const d = await loadCommentary(urlRef, segment, p);
          if (parts.length > 1) setExtra((prev) => [...prev.filter((g) => !p.includes(g.en)), ...d.groups]);
          return d;
        }),
      );
      const bad = results.find((r) => r.status === "rejected");
      if (bad) throw bad.reason;
      const data = { groups: results.flatMap((r) => (r.status === "fulfilled" ? r.value.groups : [])) };
      setExtra((prev) => [...prev.filter((g) => !names.includes(g.en)), ...data.groups]);
      // מפרש שאין לו טקסט עברי כלל — מסמנים כנטען (ריק) כדי שלא יוצג שוב ככפתור
      const got = new Set(data.groups.map((g) => g.en));
      const empty = names.filter((n) => !got.has(n));
      if (empty.length) setExtra((prev) => [...prev, ...empty.map((en) => ({ en, he: "", era: "OTHER" as Era, order: 999, comments: [] }))]);
      setLoad({ status: "idle" });
      if (names.length === 1) setFilter({ kind: "one", en: names[0] });
    } catch (e) {
      setLoad({ status: "error", message: e instanceof Error ? e.message : "הטעינה נכשלה" });
    }
  };

  const visible = useMemo(() => {
    const real = groups.filter((g) => g.comments.length > 0);
    let out = filter.kind === "all" ? real : filter.kind === "era" ? real.filter((g) => g.era === filter.era) : filter.kind === "century" ? real.filter((g) => centuryOf(yearOf(g.en)) === filter.c) : real.filter((g) => g.en === filter.en);
    // מוסתר נשאר זמין כשבוחרים בו במפורש ("רק X")
    if (filter.kind !== "one") out = out.filter((g) => eraAllowed(g.era, settings));
    out = arrangeGroups(out, filter.kind === "one" ? { ...prefs, hidden: [] } : prefs, yearOf);
    const nq = normalizeHebrew(q);
    if (nq.length >= 2)
      out = out
        .map((g) => ({ ...g, comments: g.comments.filter((c) => normalizeHebrew(`${c.dibur ?? ""} ${c.plain}`).includes(nq)) }))
        .filter((g) => g.comments.length > 0);
    return out;
  }, [groups, filter, prefs, q, settings, yearOf]);
  const hiddenHere = groups.filter((g) => g.comments.length > 0 && prefs.hidden.includes(g.en));
  const visibleComments = visible.flatMap((g) => g.comments.map((c) => ({ g, c })));
  const readAll = () => {
    if (readingAll) return readingAll();
    const st = settingsStore.get();
    const items = visibleComments.map(({ g, c }, i) => ({ id: i, text: `${g.he}. ${c.dibur ?? ""} ${c.plain}` }));
    const stop = speakSequence(items, st.ttsRate * (st.ttsCommentRate ?? 1), (id) => setReadingId(id === null ? null : (visibleComments[id]?.c.id ?? null)), {
      voice: st.ttsVoice,
      pauseMs: (st.ttsPause ?? 0) * 1000,
      onDone: () => (setReadingAll(null), setReadingId(null)),
    });
    setReadingAll(() => () => (stop(), setReadingAll(null), setReadingId(null)));
  };
  const allToSheet = () => {
    for (const { g, c } of visibleComments)
      addToSheet({ kind: "comment", ref: c.sourceRef, heRef: c.sourceHeRef || c.sourceRef, title: g.he, html: (c.dibur ? `<b>${c.dibur}.</b> ` : "") + c.bodyHtml });
    setSheeted(new Set(visibleComments.map(({ c }) => c.id)));
  };
  const exportAll = () =>
    downloadText(
      [`מפרשים על ${heRef ?? urlRef ?? ""}`, "", ...visible.map((g) => [`■ ${g.he}`, ...g.comments.map((c) => `${c.dibur ? `${c.dibur} — ` : ""}${c.plain}\n(${c.sourceHeRef || c.sourceRef})`), ""].join("\n\n"))].join("\n"),
      `${urlRef ?? "commentary"}${segment ? `.${segment}` : ""}-commentary.txt`,
      "text/plain",
    );
  const visiblePending = filter.kind === "all" ? pending : filter.kind === "era" ? pending.filter((p) => p.era === filter.era) : filter.kind === "century" ? pending.filter((p) => centuryOf(yearOf(p.en)) === filter.c) : [];
  const realGroups = groups.filter((g) => g.comments.length > 0);
  const centuries = [...new Set([...realGroups, ...pending].map((g) => centuryOf(yearOf(g.en))).filter((c): c is number => c !== null))].sort((a, b) => a - b);

  if (realGroups.length === 0 && pending.length === 0 && load.status !== "loading") {
    return (
      <div className="animate-pop rounded-3xl border border-line p-6 text-center text-sm text-muted">
        <p className="text-3xl"><Icon name="eyeOff" /></p>
        <p className="mt-2">אין פירושים על קטע זה ב-Sefaria.</p>
      </div>
    );
  }

  const chip = (label: string, on: boolean, onClick: () => void, count?: number) => (
    <button
      key={label}
      onClick={onClick}
      aria-pressed={on}
      className={`press shrink-0 rounded-lg border px-3 py-1 text-xs transition ${on ? "border-transparent bg-accent font-semibold text-bg shadow" : "border-line bg-surface text-muted hover:text-ink"}`}
    >
      {label}
      {count !== undefined && <span className="ms-1 opacity-70">{count}</span>}
    </button>
  );

  return (
    <div>
      <div className="sticky -top-4 z-10 -mx-4 -mt-4 mb-4 space-y-2 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap gap-1.5">
          {chip("הכול", filter.kind === "all", () => setFilter({ kind: "all" }))}
          {ERA_FILTERS.map((era) => {
            const n = realGroups.filter((g) => g.era === era).length + pending.filter((p) => p.era === era).length;
            return n > 0 ? chip(ERA_LABELS[era], filter.kind === "era" && filter.era === era, () => setFilter({ kind: "era", era }), n) : null;
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" data-comment-tools>
          <label className="sr-only" htmlFor={`cq-${segment}`}>חיפוש בתוך הפירושים</label>
          <input
            id={`cq-${segment}`}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="חיפוש בפירושים…"
            className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-1 text-xs outline-none focus:border-accent"
            data-comment-search
          />
          <button
            type="button"
            onClick={() => commentPrefsStore.set((p) => ({ ...p, sort: p.sort === "order" ? "length" : p.sort === "length" ? "chrono" : "order" }))}
            aria-pressed={prefs.sort !== "order"}
            className="press rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-muted hover:text-ink"
            title="מיון: סדר רגיל → לפי אורך → כרונולוגי (לפי שנת החיבור)"
            data-sort-length
          >
            ↕ {prefs.sort === "length" ? "לפי אורך" : prefs.sort === "chrono" ? "כרונולוגי" : "לפי סדר"}
          </button>
          <label className="sr-only" htmlFor={`era-${segment}`}>
            הצגת מפרשים לפי תקופה (בכל הקטעים)
          </label>
          <select
            id={`era-${segment}`}
            value={settings.eraOnly ?? "all"}
            onChange={(e) => settingsStore.set((x) => ({ ...x, eraOnly: e.target.value as "all" | "RISHONIM" | "ACHARONIM" }))}
            className="rounded-lg border border-line bg-surface px-2 py-1 text-xs text-muted"
            title="סינון קבוע לכל הקטעים (תרגומים מוצגים תמיד)"
            data-era-only
          >
            <option value="all">כל התקופות</option>
            <option value="RISHONIM">רק ראשונים</option>
            <option value="ACHARONIM">רק אחרונים</option>
          </select>
          {centuries.length > 1 && (
            <select
              aria-label="מפרשים לפי מאה (בקטע הזה)"
              value={filter.kind === "century" ? filter.c : ""}
              onChange={(e) => setFilter(e.target.value ? { kind: "century", c: Number(e.target.value) } : { kind: "all" })}
              className="rounded-lg border border-line bg-surface px-2 py-1 text-xs text-muted"
              title="לפי שנת החיבור ב-Sefaria, או תקופת חייו המשוערת של המפרש"
              data-century
            >
              <option value="">כל המאות</option>
              {centuries.map((c) => (
                <option key={c} value={c}>
                  {centuryLabel(c)}
                </option>
              ))}
            </select>
          )}
          {realGroups.length > 1 && (
            <button
              type="button"
              onClick={() => {
                const first = filter.kind === "one" ? filter.en : realGroups[0].en;
                setComparing([first, realGroups.find((g) => g.en !== first)!.en]);
              }}
              className="press rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-muted hover:text-ink"
              data-compare-open
            >
              ⇆ השוואה
            </button>
          )}
          <button
            type="button"
            onClick={() => settingsStore.set((x) => ({ ...x, verseWords: !x.verseWords }))}
            aria-pressed={!!settings.verseWords}
            className={`press rounded-lg border px-2.5 py-1 text-xs ${settings.verseWords ? "border-accent text-ink" : "border-line text-muted hover:text-ink"} bg-surface`}
            title="הדגשת המילים מהקטע שמופיעות בפירושים"
            data-verse-words
          >
            מילות הקטע
          </button>
          {realGroups.length > 1 && (
            <button
              type="button"
              onClick={() => {
                const pool = realGroups.filter((g) => !(filter.kind === "one" && filter.en === g.en));
                setFilter({ kind: "one", en: pool[Math.floor(Math.random() * pool.length)].en });
              }}
              className="press rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-muted hover:text-ink"
              data-random-commentator
            >
              מפרש אקראי
            </button>
          )}
        </div>
        {pending.length > 0 && (
          <p className="text-[11px] text-muted" aria-live="polite" data-pending-count>
            עוד {pending.reduce((t, p) => t + p.refs.length, 0)} פירושים של {pending.length} מפרשים עוד לא נטענו (למטה)
          </p>
        )}
        {realGroups.length > 6 && (
          <>
            <label className="sr-only" htmlFor={`cn-${segment}`}>סינון לפי שם מפרש</label>
            <input
              id={`cn-${segment}`}
              value={nameQ}
              onChange={(e) => setNameQ(e.target.value)}
              placeholder="שם מפרש…"
              className="w-32 rounded-lg border border-line bg-surface px-3 py-0.5 text-xs outline-none focus:border-accent"
              data-name-filter
            />
          </>
        )}
        <div className="scrollbar-thin flex gap-1.5 overflow-x-auto pb-1">
          {realGroups.filter((g) => !nameQ.trim() || g.he.includes(nameQ.trim()) || g.en.toLowerCase().includes(nameQ.trim().toLowerCase())).map((g) => chip(`רק ${g.he}`, filter.kind === "one" && filter.en === g.en, () => setFilter({ kind: "one", en: g.en }), g.comments.length))}
        </div>
      </div>

      {visible.length === 0 && visiblePending.length === 0 && (
        <p className="animate-pop text-center text-sm text-muted">{q.trim().length >= 2 ? `אין פירוש שמכיל "${q.trim()}"` : "אין מפרשים בקטגוריה זו בקטע הנבחר."}</p>
      )}
      {visibleComments.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-muted" data-commentary-bulk>
          {q.trim().length >= 2 && <span data-comment-hits>{visibleComments.length === 1 ? "פירוש אחד מכיל" : `${visibleComments.length} פירושים מכילים`} את החיפוש</span>}
          {ttsSupported() && (
            <button type="button" onClick={readAll} aria-pressed={!!readingAll} className="hover:text-ink" data-read-all>
              {readingAll ? "עצירת ההקראה" : `הקראת כל הפירושים (${visibleComments.length})`}
            </button>
          )}
          <button type="button" onClick={allToSheet} className="hover:text-ink" data-all-to-sheet>
            הכול לדף מקורות
          </button>
          <button type="button" onClick={exportAll} className="hover:text-ink" data-export-commentary>
            ייצוא לקובץ
          </button>
          {hiddenHere.length > 0 && (
            <button type="button" onClick={() => commentPrefsStore.set((p) => ({ ...p, hidden: p.hidden.filter((h) => !hiddenHere.some((g) => g.en === h)) }))} className="hover:text-ink" data-unhide>
              הצגת {hiddenHere.length} מוסתרים
            </button>
          )}
        </div>
      )}

      <div className="space-y-5">
        {visible.map((g, gi) => (
          <section key={g.en} className="animate-fade-up" style={{ ["--i" as string]: gi }}>
            <h2 className="mb-2 flex items-center gap-2">
              <Avatar name={g.he} colorKey={g.en} />
              <span className="font-serif text-lg font-bold">{g.he}</span>
              {FULL_NAME[g.en] && <span className="text-xs text-muted" data-full-name>{FULL_NAME[g.en]}</span>}
              {chapter && (
                <button type="button" onClick={() => setRun(g.en)} title={`כל הפירוש של ${g.he} על הפרק, ברצף`} className="rounded-lg px-1 text-[11px] text-muted hover:text-ink" data-commentator-run>
                  ברצף
                </button>
              )}
              {g.comments.length > 0 && <LangBadge html={g.comments.map((c) => c.bodyHtml).join(" ")} />}
              <span className="rounded-lg bg-surface-2 px-2 text-[11px] text-muted" data-era-years>
                {ERA_LABELS[g.era]}
                {(() => {
                  const y = commentators.find((c) => c.en === g.en)?.year;
                  if (typeof y === "number") return ` · נכתב ב-${fmtYear(y)}`;
                  const ap = APPROX_YEARS[g.en];
                  return ap ? ` · בערך ${fmtYear(ap.from)}–${fmtYear(ap.to)}` : "";
                })()}
              </span>
              <button
                type="button"
                onClick={() => togglePref("pinned", g.en)}
                aria-pressed={prefs.pinned.includes(g.en)}
                aria-label={prefs.pinned.includes(g.en) ? `ביטול הנעיצה של ${g.he}` : `נעיצת ${g.he} בראש הרשימה`}
                title="נעיצה בראש הרשימה (בכל הקטעים)"
                className={`press rounded-lg px-1 text-sm ${prefs.pinned.includes(g.en) ? "" : "opacity-40 hover:opacity-100"}`}
                data-pin
              >
                <Icon name="pin" />
              </button>
              {g.comments[0]?.sourceRef && (
                <a
                  href={sefariaSiteUrl(g.comments[0].sourceRef.replace(/(:\d+){1,2}$/, ""))}
                  target="_blank"
                  rel="noreferrer"
                  title={`כל הפירוש של ${g.he} על הפרק ב-Sefaria`}
                  className="rounded-lg px-1 text-[11px] text-muted hover:text-ink"
                  data-full-chapter
                >
                  הפרק ↗
                </a>
              )}
              <button
                type="button"
                onClick={() => togglePref("hidden", g.en)}
                aria-label={`הסתרת ${g.he} מהרשימה`}
                title="הסתרה (אפשר להחזיר מ״הצגת מוסתרים״)"
                className="press rounded-lg px-1 text-xs opacity-40 hover:opacity-100"
                data-hide
              >
                <Icon name="eyeOff" />
              </button>
              {commentators.find((c) => c.en === g.en)?.index && (
                <button
                  onClick={() => setProfile((p) => (p === g.en ? null : g.en))}
                  aria-expanded={profile === g.en}
                  title={`מי היה ${g.he}?`}
                  className="press ms-auto rounded-lg border border-line px-2 text-[11px] text-muted transition hover:border-accent hover:text-accent"
                >
                  מי זה?
                </button>
              )}
            </h2>
            {profile === g.en && (
              <div className="mb-3">
                <AuthorCard index={commentators.find((c) => c.en === g.en)!.index} onClose={() => setProfile(null)} />
              </div>
            )}
            <div className="space-y-2">
              {g.comments.map((c) => (
                <ReadObserver
                  key={c.id}
                  data-cm={segment}
                  data-dib={c.dibur ?? undefined}
                  id={anchorOf(c.id)}
                  commentId={c.id}
                  read={readSet.has(c.id)}
                  className={` rounded-2xl border border-line bg-surface p-3.5 text-[0.95rem] leading-relaxed ${readSet.has(c.id) ? "comment-read" : ""} ${readingId === c.id ? "tts-active" : ""}`}
                  style={{ borderInlineStartWidth: 4, borderInlineStartColor: avatarColor(g.en) }}
                >
                  {readSet.has(c.id) && (
                    <span className="float-end text-[10px] text-muted" title="כבר קראתם את הפירוש הזה" data-comment-read>
                      ✓ נקרא
                    </span>
                  )}
                  {c.dibur && (
                    <button
                      type="button"
                      onClick={() => flashDibur(segment, c.dibur!)}
                      title="הדגשת המילים בטקסט המקור"
                      className="comment-dibur mb-1 block text-start font-serif font-bold hover:text-accent"
                      data-dibur-click
                    >
                      {c.dibur}
                    </button>
                  )}
                  <div
                    className={`sefaria-html ${g.era === "TARGUM" ? "text-source" : "comment-body"} ${c.plain.length > 700 && !expanded.has(c.id) ? "line-clamp-6" : ""}`}
                    dangerouslySetInnerHTML={{ __html: commentHtml(c.bodyHtml, verseWords, settings.gloss !== false) }}
                  />
                  {g.en === "Rashi" && settings.rashiPlain !== false && (() => {
                    const plain = decipherComment(c.bodyHtml, { aramaic: commentLang(c.bodyHtml) === "aramaic" });
                    return plain ? (
                      <div
                        className="rashi-plain mt-2 rounded-e-lg border-s-[3px] border-accent/60 bg-accent-soft/40 px-3 py-2 text-[0.9rem] leading-relaxed text-ink/90"
                        style={{ fontFamily: "var(--font-sans)" }}
                        data-rashi-plain
                      >
                        <span className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-wide text-accent">
                          בלשון ברורה · פענוח ראשי תיבות וארמית
                        </span>
                        {plain}
                      </div>
                    ) : null;
                  })()}
                  {c.plain.length > 700 && (
                    <button type="button" onClick={() => setExpanded((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })} className="mt-1 text-xs font-semibold text-accent hover:underline" data-read-more aria-expanded={expanded.has(c.id)}>
                      {expanded.has(c.id) ? "▲ פחות" : "▼ להמשך הפירוש"}
                    </button>
                  )}
                  {c.sourceRef && (
                    <span className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-muted">
                      <a href={sefariaSiteUrl(c.sourceRef)} target="_blank" rel="noreferrer" className="hover:underline" title="פתיחה ב-Sefaria">
                        {c.sourceHeRef || c.sourceRef} ↗
                      </a>
                      <span data-comment-words>
                        {(() => {
                          const w = c.plain.split(/\s+/).filter(Boolean).length;
                          return `${w.toLocaleString("he-IL")} מילים · ${lengthLabel(w)}`;
                        })()}
                      </span>
                      <button onClick={() => copyText(`${g.he}${c.dibur ? ` — ${c.dibur}` : ""}: ${stripHtml(c.bodyHtml)}\n(${c.sourceHeRef || c.sourceRef})`, `הפירוש של ${g.he} הועתק`)} className="hover:text-ink">
                        העתקה
                      </button>
                      {urlRef && <button type="button" onClick={() => toNotebook(urlRef, `${heRef ?? ""}, ${g.he}${c.dibur ? `, ${c.dibur}` : ""}: ${c.plain}`)} className="hover:text-ink" data-to-notebook>למחברת</button>}
                      <Grip t={`${g.he}${c.dibur ? `, ${c.dibur}` : ""}: ${c.plain}`} />
                      {urlRef && segment && (
                        <button
                          onClick={() => copyText(`${location.origin}${studyHref(`${urlRef}.${segment}`)}#${anchorOf(c.id)}`, "הקישור לפירוש הועתק")}
                          className="hover:text-ink"
                          data-comment-link
                        >
                          קישור
                        </button>
                      )}
                      <button onClick={() => copyText(stripNikud(`${g.he}${c.dibur ? ` — ${c.dibur}` : ""}: ${c.plain}\n(${c.sourceHeRef || c.sourceRef})`), "הועתק בלי ניקוד")} className="hover:text-ink" data-copy-plain>
                        א׳ בלי ניקוד
                      </button>
                      {heRef && (
                        <Link href={`/ask?q=${encodeURIComponent(`${g.he} ${heRef.split(" · ")[0]}`)}`} className="hover:text-ink" data-ask-comment>
                          לשאול על הפירוש
                        </Link>
                      )}
                      {ttsSupported() && (
                        <button onClick={() => {
                          const st = settingsStore.get();
                          speakSequence([{ id: 1, text: `${c.dibur ?? ""} ${c.plain}` }], st.ttsRate * (st.ttsCommentRate ?? 1), (id) => setReadingId(id === null ? null : c.id), { voice: st.ttsVoice, onDone: () => setReadingId(null) });
                        }} className="hover:text-ink">
                          הקראה
                        </button>
                      )}
                      <button
                        onClick={() => {
                          addToSheet({ kind: "comment", ref: c.sourceRef, heRef: c.sourceHeRef || c.sourceRef, title: g.he, html: (c.dibur ? `<b>${c.dibur}.</b> ` : "") + c.bodyHtml });
                          setSheeted((s) => new Set(s).add(c.id));
                        }}
                        className="hover:text-ink"
                      >
                        {sheeted.has(c.id) ? "✓ בדף המקורות" : "לדף מקורות"}
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            const blob = await renderShareImage({ html: (c.dibur ? `<b>${c.dibur}.</b> ` : "") + c.bodyHtml, heRef: `${g.he} · ${c.sourceHeRef || c.sourceRef}`, subtitle: heRef });
                            await shareOrDownload(blob, `${(c.sourceRef || "comment").replace(/[^\w.:-]+/g, "_")}.png`, `${g.he} — ${c.sourceHeRef || ""}`);
                          } catch {
                            toast("יצירת התמונה נכשלה — נסו שוב", "⚠️");
                          }
                        }}
                        className="hover:text-ink"
                        data-comment-image
                      >
                        תמונה
                      </button>
                      <button type="button" onClick={() => floatComment({ title: g.he, sub: c.sourceHeRef || c.sourceRef, html: (c.dibur ? `<b>${c.dibur}.</b> ` : "") + c.bodyHtml })} className="hover:text-ink" title="נשאר פתוח גם כשעוברים קטע" data-float-comment>
                        🗗 חלון צף
                      </button>
                      {g.era !== "TARGUM" && (
                        <button type="button" onClick={() => setLinksOpen((x) => (x === c.id ? null : c.id))} aria-expanded={linksOpen === c.id} className="hover:text-ink" data-comment-links>
                          מי מצטט ומי מפרש אותו
                        </button>
                      )}
                      {c.sourceRef && (
                        <button type="button" onClick={() => setVersionsOpen((x) => (x === c.id ? null : c.id))} aria-expanded={versionsOpen === c.id} className="hover:text-ink" data-comment-versions-btn>
                          גרסאות
                        </button>
                      )}
                    </span>
                  )}
                  {versionsOpen === c.id && c.sourceRef && <CommentVersions refEn={c.sourceRef} />}
                  {linksOpen === c.id && c.sourceRef && <CommentLinks refEn={c.sourceRef} />}
                </ReadObserver>
              ))}
            </div>
            {chapter && filter.kind === "one" && (
              <NextFromSame
                he={g.he}
                nextSegment={chapter.segments.find((s) => s.n > (segment ?? 0) && [...(chapter.commentary[s.n] ?? []), ...(chapter.pending[s.n] ?? [])].some((x) => x.en === g.en))?.n ?? null}
                segLabel={(n) => chapter.segments.find((s) => s.n === n)?.label ?? String(n)}
                nextUrlRef={chapter.next}
                onSelectSegment={onSelectSegment}
              />
            )}
          </section>
        ))}
      </div>
      {comparing && <CompareCommentators groups={realGroups} initial={comparing} heRef={heRef} sourceHtml={sourceHtml} onClose={() => setComparing(null)} />}
      {run && chapter && <CommentatorRunDialog text={chapter} en={run} onClose={() => setRun(null)} onSelectSegment={onSelectSegment} />}

      {(visiblePending.length > 0 || load.status !== "idle") && (
        <section className="animate-fade-up mt-6 rounded-3xl border border-line p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">מפרשים נוספים על הקטע</h2>
            {visiblePending.length > 1 && (
              <button
                onClick={() => fetchMore(visiblePending.map((p) => p.en))}
                disabled={load.status === "loading"}
                className="press rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-bg shadow disabled:opacity-60"
              >
                טעינת כולם ({visiblePending.reduce((s, p) => s + p.refs.length, 0)})
              </button>
            )}
          </div>
          {load.status === "loading" && (
            <div className="mb-3 space-y-2" role="status" aria-label="טוען פירושים">
              {[0, 1].map((i) => (
                <div key={i} className="shimmer h-14 rounded-2xl" />
              ))}
            </div>
          )}
          {load.status === "error" && (
            <p className="mb-3 rounded-2xl bg-accent-soft p-3 text-sm">
              <Icon name="sad" /> {load.message}{" "}
              <button onClick={() => setLoad({ status: "idle" })} className="font-semibold text-accent underline">
                סגירה
              </button>
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            {visiblePending.map((p) => (
              <button
                key={p.en}
                onClick={() => fetchMore([p.en])}
                disabled={load.status === "loading"}
                title={ERA_LABELS[p.era]}
                className="press flex items-center gap-1.5 rounded-full border border-line bg-surface py-1 pe-3 ps-1 text-xs transition hover:border-accent disabled:opacity-60"
              >
                <Avatar name={p.he} colorKey={p.en} size="sm" />
                <span className="font-medium">{p.he}</span>
                <span className="text-muted">{p.refs.length}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function fmtYear(y: number): string {
  return y < 0 ? `${-y} לפנה״ס` : String(y);
}

// ---------------------------------------------------------------------------
// מטמון פירושים שנטענו לפי דרישה (מעבר מהיר חזרה), טעינה מוקדמת, ועזרי תצוגה
// ---------------------------------------------------------------------------

const commentaryCache = new Map<string, CommentatorGroup>();
const cacheKey = (urlRef: string, segment: number, en: string) => `${urlRef}|${segment}|${en}`;

/** טוען מפרשים נוספים לקטע — מהמטמון אם אפשר; מפרש בלי טקסט נשמר כקבוצה ריקה */
async function loadCommentary(urlRef: string, segment: number, names: string[]): Promise<{ groups: CommentatorGroup[] }> {
  const cached = names.map((en) => commentaryCache.get(cacheKey(urlRef, segment, en)));
  if (cached.every(Boolean)) return { groups: cached.filter((g): g is CommentatorGroup => !!g && g.comments.length > 0) };
  const res = await fetch(`/api/commentary/${encodeURIComponent(urlRef)}?segment=${segment}&names=${encodeURIComponent(names.join(","))}`);
  const data = (await res.json()) as { groups?: CommentatorGroup[]; error?: string };
  if (!res.ok || !data.groups) throw new Error(data.error ?? "הטעינה נכשלה");
  for (const g of data.groups) commentaryCache.set(cacheKey(urlRef, segment, g.en), g);
  for (const en of names) if (!data.groups.some((g) => g.en === en)) commentaryCache.set(cacheKey(urlRef, segment, en), { en, he: "", era: "OTHER", order: 999, comments: [] });
  if (commentaryCache.size > 400) commentaryCache.delete(commentaryCache.keys().next().value!);
  return { groups: data.groups };
}

/** הדגשת דיבור המתחיל בטקסט המקור לכמה שניות */
function flashDibur(segment: number | undefined, dibur: string) {
  const root = segment ? (document.querySelector(`[data-seg="${segment}"]`) as HTMLElement | null) : null;
  if (!root) return;
  const words = dibur.replace(/[.,:;'"״׳()]/g, " ").trim();
  const n = highlightMatches(root, words, "dh") || highlightMatches(root, words.split(/\s+/).slice(0, 2).join(" "), "dh") || highlightMatches(root, words.split(/\s+/)[0] ?? "", "dh");
  if (!n) return;
  root.scrollIntoView({ block: "nearest", behavior: "smooth" });
  setTimeout(() => (globalThis as { CSS?: { highlights?: Map<string, unknown> } }).CSS?.highlights?.delete("dh"), 4000);
}

/** גוף הפירוש לתצוגה: ראשי תיבות בריחוף והדגשת מילות הקטע */
function commentHtml(html: string, verseWords: string[], gloss: boolean): string {
  let h = gloss ? glossify(html, { aramaic: false }) : html;
  if (verseWords.length) h = highlightKeywords(h, verseWords).replace(/class="kw-mark"/g, 'class="vw-mark"');
  return h;
}

/** כרטיס פירוש שמסומן "נקרא" אחרי שהיה גלוי שתי שניות */
function ReadObserver({ commentId, read, children, ...rest }: { commentId: string; read: boolean; children: React.ReactNode; id: string; className: string; style: React.CSSProperties; "data-cm"?: number; "data-dib"?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || read || typeof IntersectionObserver === "undefined") return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e.isIntersecting) t = setTimeout(() => markCommentRead(commentId), 2000);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => (io.disconnect(), clearTimeout(t));
  }, [commentId, read]);
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}

/** מפרש אחד לאורך כל הפרק, ברצף */
function CommentatorRunDialog({ text, en, onClose, onSelectSegment }: { text: StudyText; en: string; onClose: () => void; onSelectSegment?: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const runList = commentatorRun(text.commentary, en);
  const he = text.commentators.find((c) => c.en === en)?.he ?? runList[0]?.comments[0]?.commentatorHe ?? en;
  useEffect(() => {
    ref.current?.focus();
    const on = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3" onClick={onClose}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`${he} על ${text.heRef} ברצף`}
        onClick={(e) => e.stopPropagation()}
        className="animate-pop scrollbar-thin max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-2xl outline-none"
        data-run-dialog
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold">
            <Avatar name={he} colorKey={en} /> {he} על {text.heRef}
          </h2>
          <button type="button" onClick={onClose} className="press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent" aria-label="סגירה">
            ✕
          </button>
        </div>
        {runList.length === 0 ? (
          <p className="text-sm text-muted">הפירושים של {he} על הפרק עוד לא נטענו (מפרש שנטען לפי דרישה מופיע כאן אחרי שפותחים אותו בקטע).</p>
        ) : (
          <div className="space-y-4">
            {runList.map(({ n, comments }) => (
              <section key={n}>
                <button type="button" onClick={() => (onSelectSegment?.(n), onClose())} className="mb-1 rounded-lg bg-surface-2 px-2.5 py-0.5 text-xs font-semibold hover:text-accent">
                  קטע {text.segments.find((s) => s.n === n)?.label ?? n} ←
                </button>
                {comments.map((c) => (
                  <p key={c.id} className="comment-body text-[0.95rem] leading-relaxed">
                    {c.dibur && <b className="font-serif">{c.dibur}. </b>}
                    <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: c.bodyHtml }} />
                  </p>
                ))}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
