"use client";

import Icon from "@/components/ui/Icon";
import { HitStudyLink, HitWideContext } from "./search/HitContext";
import { SaveSearchAlert, SearchAlertsList } from "./search/SearchAlerts";
import { SaveTopic, StudyTopicList } from "./search/StudyTopics";

import { settingsStore } from "@/lib/reader";

import Link from "next/link";
import { NextSteps } from "@/components/ui/EmptyState";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BOOKS, CORPORA, CORPUS_LABELS, CORPUS_STYLE, type Corpus } from "@/lib/catalog";
import { parseHebrewRef, parseUrlRef, studyHref } from "@/lib/refs";
import { createLocalStore } from "@/lib/local-store";
import { latinBooks } from "@/lib/search-utils";
import { timeAgoHe } from "@/lib/progress";
import type { SearchHit, SearchResult } from "@/lib/search";
import { addToSheet } from "@/lib/reader";
import { copyText, toast } from "@/lib/toast";
import { downloadText } from "@/lib/browser-tools";
import SearchExtras from "./search/SearchExtras";
import WordSpread from "./search/WordSpread";
import SearchOpsHelp from "./search/SearchOpsHelp";
import { FingerWrite, HitColumns, HitPreview, TopicCloud, withWord } from "./search/SearchPlus";
import MiniCover from "@/components/ui/MiniCover";
import { describeOps, parseSearchOps } from "@/lib/search-ops";
import { bookOfHit, hitsByBook, sortHitsByBookOrder } from "@/lib/search-utils";

const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const bare = (s: string) => s.replace(/[\u0591-\u05c7"״׳']/g, "").replace(/־/g, " ").replace(/\s+/g, " ").trim();
const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

/** CSV של התוצאות שנטענו (BOM כדי שאקסל יקרא עברית) */
export function hitsToCsv(hits: SearchHit[]): string {
  const rows = [["מראה מקום", "Ref", "מפרש", "קטע", "קישור"].map(csvCell).join(",")];
  for (const h of hits) rows.push([h.heRef, h.ref, h.isCommentary ? "כן" : "", plain(h.snippet ?? ""), h.sefariaUrl].map(csvCell).join(","));
  return "\uFEFF" + rows.join("\r\n");
}

interface Params {
  q: string;
  corpus: Corpus | null;
  commentary: boolean;
  exact: boolean;
  /** כתיב מלא וחסר */
  spell?: boolean;
  /** ניקוד מדויק */
  nikud?: boolean;
  /** חיפוש מלא בתוך ספר אחד (כותרת Sefaria) */
  book?: string;
}

const recentStore = createLocalStore<string[]>("sefer:recent-searches", []);
/** מתי חיפשו כל ביטוי וכמה פעמים — לתאריכים ול"חיפושים פופולריים" */
const searchMetaStore = createLocalStore<Record<string, { n: number; at: number }>>("sefer:search-meta", {}, (raw) => (raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, { n: number; at: number }>) : {}));
const compactStore = createLocalStore<boolean>("sefer:search-compact", false, (raw) => raw === true);
const columnsStore = createLocalStore<boolean>("sefer:search-columns", false, (raw) => raw === true);
const TOPICS = [["שבת", "shabbat-window"], ["שלום", "olive"], ["תשובה", "path"], ["ירושלים", "kotel"], ["חסד", "harvest"], ["תפילה", "synagogue"], ["אמונה", "sunrise-scroll"], ["חכמה", "library"]];
const EXAMPLES = ["הוו מתונים בדין", "נר חנוכה", "ואהבת לרעך כמוך", "אין מעמידין", "שלום גדול"];

function corpusOfStudyRef(studyRef: string | null): Corpus | null {
  return studyRef ? (parseUrlRef(studyRef)?.book?.corpus ?? null) : null;
}

export default function SearchClient({ initial }: { initial: Params }) {
  const [params, setParams] = useState<Params>(initial);
  const [draft, setDraft] = useState(initial.q);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [nextFrom, setNextFrom] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  // טעינה אינסופית: עד 5 עמודים אוטומטית, ואחר כך בכפתור (כדי שהתחתית — והקישורים בה — יישארו נגישים)
  const sentinelRef = useRef<HTMLDivElement>(null);
  const autoLoads = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const recent = recentStore.use();
  const searchMeta = searchMetaStore.use();
  const compact = compactStore.use();
  const popular = Object.entries(searchMeta)
    .filter(([, v]) => v.n >= 2)
    .sort((a, b) => b[1].n - a[1].n)
    .slice(0, 6);
  const typeAhead = useMemo(() => {
    const d = draft.trim();
    if (d.length < 2) return recent;
    const latin = latinBooks(d).map((b) => b.he);
    const books = BOOKS.filter((b) => b.he.startsWith(d)).map((b) => b.he);
    return [...new Set([...recent.filter((r) => r.includes(d)), ...latin, ...books])].slice(0, 10);
  }, [draft, recent]);
  const opsSummary = useMemo(() => describeOps(parseSearchOps(params.q), { spell: params.spell, nikud: params.nikud }), [params.q, params.spell, params.nikud]);
  const reqId = useRef(0);
  const seenRef = useRef<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [filterCorpus, setFilterCorpus] = useState<Corpus | null>(null);
  const [filterBook, setFilterBook] = useState("");
  const [within, setWithin] = useState("");
  const [peek, setPeek] = useState<number | null>(null);
  const columns = columnsStore.use();
  const closePeek = useCallback(() => setPeek(null), []);
  const [order, setOrder] = useState<"relevance" | "books">("relevance");
  useEffect(() => {
    setFilterCorpus(null);
    setFilterBook("");
    setWithin("");
    setPeek(null);
  }, [params]);
  /** פילוח התוצאות שנטענו לפי אוסף */
  const byCorpus = useMemo(() => {
    const m = new Map<Corpus | null, number>();
    for (const h of hits) {
      const c = corpusOfStudyRef(h.studyRef);
      m.set(c, (m.get(c) ?? 0) + 1);
    }
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [hits]);
  const books = useMemo(() => hitsByBook(hits), [hits]);
  const shown = useMemo(() => {
    let l = filterCorpus ? hits.filter((h) => corpusOfStudyRef(h.studyRef) === filterCorpus) : hits;
    if (filterBook) l = l.filter((h) => bookOfHit(h)?.en === filterBook);
    const w = bare(within);
    if (w) l = l.filter((h) => w.split(" ").every((x) => bare(`${plain(h.snippet ?? "")} ${h.heRef}`).includes(x)));
    return order === "books" ? sortHitsByBookOrder(l) : l;
  }, [hits, filterCorpus, filterBook, within, order]);

  const run = useCallback(async (p: Params, from = 0) => {
    if (!p.q.trim()) return;
    const id = ++reqId.current;
    if (!from) autoLoads.current = 0;
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams({ q: p.q.trim(), from: String(from) });
    if (p.corpus) qs.set("corpus", p.corpus);
    if (p.commentary) qs.set("commentary", "1");
    if (p.exact) qs.set("exact", "1");
    if (p.spell) qs.set("spell", "1");
    if (p.nikud) qs.set("nikud", "1");
    if (p.book) qs.set("book", p.book);
    if (from) qs.set("seen", seenRef.current.slice(-150).join("|"));
    try {
      const res = await fetch(`/api/search?${qs}`);
      const data = (await res.json()) as SearchResult & { error?: string };
      if (id !== reqId.current) return;
      if (!res.ok) throw new Error(data.error ?? "החיפוש נכשל");
      setHits((h) => {
        const next = from ? [...h, ...data.hits.filter((x) => !h.some((y) => y.ref === x.ref))] : data.hits;
        seenRef.current = next.map((x) => x.ref);
        return next;
      });
      setTotal(data.total);
      setNextFrom(data.nextFrom);
    } catch (e) {
      if (id === reqId.current) setError((e as Error).message);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, []);

  // ריצה ראשונה + סנכרון הכתובת
  useEffect(() => {
    const url = new URL(window.location.href);
    url.search = "";
    if (params.q) url.searchParams.set("q", params.q);
    if (params.corpus) url.searchParams.set("corpus", params.corpus);
    if (params.commentary) url.searchParams.set("commentary", "1");
    if (params.exact) url.searchParams.set("exact", "1");
    if (params.spell) url.searchParams.set("spell", "1");
    if (params.nikud) url.searchParams.set("nikud", "1");
    if (params.book) url.searchParams.set("book", params.book);
    window.history.replaceState(null, "", url);
    if (params.q) run(params);
    else {
      setHits([]);
      setTotal(null);
    }
  }, [params, run]);

  const submit = (q: string) => {
    const clean = q.trim().slice(0, 120);
    setDraft(clean);
    if (clean) {
      recentStore.set((r) => [clean, ...r.filter((x) => x !== clean)].slice(0, 8));
      searchMetaStore.set((m) => {
        const next = { ...m, [clean]: { n: (m[clean]?.n ?? 0) + 1, at: Date.now() } };
        const keys = Object.keys(next);
        if (keys.length > 80) for (const k of keys.sort((a, b) => next[a].at - next[b].at).slice(0, keys.length - 80)) delete next[k];
        return next;
      });
    }
    setParams((p) => ({ ...p, q: clean }));
  };

  // "/" ממקד את תיבת החיפוש
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }
      // j/k — מעבר בין התוצאות; Enter — פתיחת "ללימוד" של התוצאה הממוקדת
      const items = [...document.querySelectorAll<HTMLElement>("[data-hit]")];
      const cur = items.indexOf(document.activeElement as HTMLElement);
      // Ctrl/⌘+Enter על תוצאה ממוקדת — פתיחה בלשונית חדשה
      if (!typing && e.key === "Enter" && (e.ctrlKey || e.metaKey) && cur >= 0) {
        const a = items[cur].querySelector<HTMLAnchorElement>("a[href^='/study']");
        if (a) {
          e.preventDefault();
          window.open(a.href, "_blank", "noopener");
        }
        return;
      }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!items.length) return;
      if (e.key === "j" || e.key === "k") {
        e.preventDefault();
        const next = items[Math.max(0, Math.min(items.length - 1, cur + (e.key === "j" ? 1 : -1)))] ?? items[0];
        next.focus();
        next.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else if (e.key === "Enter" && cur >= 0) {
        items[cur].querySelector<HTMLAnchorElement>("a[href^='/study']")?.click();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  // אולי התכוונו למראה מקום
  const asRef = params.q ? parseHebrewRef(params.q) : null;

  return (
    <main className={`srch mx-auto px-4 py-8 ${columns && params.q ? "max-w-6xl" : "max-w-4xl"}`}>
      <h1 className="font-serif text-5xl font-bold sm:text-6xl">חיפוש בספרייה</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">מילים וביטויים בתנ״ך, משנה, תלמוד, תוספתא, מדרש, רמב״ם, שולחן ערוך וספרי מוסר — מנוע החיפוש של Sefaria.</p>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
        className="mt-5 flex gap-2"
      >
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          autoFocus={!initial.q && settingsStore.get().autoFocus !== false}
          placeholder="מילה, פסוק או ביטוי"
          aria-label="מילות חיפוש"
          list="search-suggest"
          className={`min-w-0 flex-1 rounded-2xl border border-line bg-surface px-5 font-serif outline-none transition focus:border-accent ${params.q ? "py-3 text-lg" : "py-5 text-2xl sm:text-3xl"}`}
        />
        <datalist id="search-suggest">
          {typeAhead.map((x) => (
            <option key={x} value={x} />
          ))}
        </datalist>
        <button type="submit" className="press rounded-2xl bg-accent px-6 font-bold text-bg shadow">
          חיפוש
        </button>
      </form>

      <div className="pills mt-3" role="group" aria-label="סינון לפי תחום">
        {([null, ...CORPORA] as (Corpus | null)[]).map((c) => {
          const on = params.corpus === c;
          return (
            <button
              key={c ?? "all"}
              aria-pressed={on}
              onClick={() => setParams((p) => ({ ...p, corpus: c }))}
              className="press rounded-lg border px-3 py-1 text-xs transition"
              style={{ borderColor: on ? (c ? CORPUS_STYLE[c].color : "var(--accent)") : "var(--line)", background: on ? `color-mix(in oklab, ${c ? CORPUS_STYLE[c].color : "var(--accent)"} 14%, var(--surface))` : undefined, fontWeight: on ? 600 : undefined }}
            >
              {c ? CORPUS_LABELS[c] : "הכל"}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted">
        <label className="flex cursor-pointer items-center gap-1.5">
          <input type="checkbox" checked={params.commentary} onChange={(e) => setParams((p) => ({ ...p, commentary: e.target.checked }))} className="accent-[var(--color-accent)]" />
          גם במפרשים
        </label>
        <label className="flex cursor-pointer items-center gap-1.5">
          <input type="checkbox" checked={params.exact} onChange={(e) => setParams((p) => ({ ...p, exact: e.target.checked }))} className="accent-[var(--color-accent)]" />
          ביטוי מדויק (בלי הטיות)
        </label>
        <label className="flex cursor-pointer items-center gap-1.5" title="מחפש גם את הכתיב המלא והחסר של המילה (מצות / מצוות)">
          <input type="checkbox" checked={!!params.spell} onChange={(e) => setParams((p) => ({ ...p, spell: e.target.checked }))} className="accent-[var(--color-accent)]" data-search-spell />
          כתיב מלא וחסר
        </label>
        <label className="flex cursor-pointer items-center gap-1.5" title="רק קטעים שבהם המילה מנוקדת בדיוק כמו בחיפוש (הקלידו את המילה עם ניקוד)">
          <input type="checkbox" checked={!!params.nikud} onChange={(e) => setParams((p) => ({ ...p, nikud: e.target.checked }))} className="accent-[var(--color-accent)]" data-search-nikud />
          ניקוד מדויק
        </label>
      </div>
      <FingerWrite onText={submit} />
      <SearchOpsHelp draft={draft} setDraft={setDraft} submit={submit} />
      {opsSummary.length > 0 && (
        <p className="mt-2 text-xs text-muted" data-search-understood>
          הבנו: {opsSummary.join(" · ")}
        </p>
      )}
      {params.book && (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm" data-book-scope>
          <span className="rounded-lg border border-accent bg-accent-soft px-3 py-0.5 font-semibold">מחפשים רק בספר: {BOOKS.find((b) => b.en === params.book)?.he ?? params.book}</span>
          <button type="button" onClick={() => setParams((p) => ({ ...p, book: undefined }))} className="text-xs text-muted underline hover:text-accent">
            חיפוש בכל הספרייה
          </button>
        </p>
      )}

      {asRef?.book && (
        <Link href={studyHref(asRef.urlRef)} className="press animate-pop mt-4 flex items-center justify-between rounded-2xl border border-accent bg-accent-soft px-4 py-2.5">
          <span>
            התכוונתם למראה המקום <b>{params.q}</b>?
          </span>
          <span className="font-semibold">ללימוד ←</span>
        </Link>
      )}

      <section aria-live="polite" className="mt-6">
        {!params.q && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-search-topics>{TOPICS.map(([w, s]) => <button key={w} type="button" onClick={() => submit(w)} className="topic-b press">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/scenes/${s}-s.webp`} alt="" width={800} height={450} /><b>{w}</b></button>)}</div>
            <TopicCloud onPick={submit} />
            <StudyTopicList />
            <SearchAlertsList />
            {recent.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold text-muted">חיפושים אחרונים</p>
                <div className="flex flex-wrap gap-1.5">
                  {recent.map((r) => (
                    <span key={r} className="inline-flex items-center rounded-full bg-surface-2 text-sm">
                      <button onClick={() => submit(r)} className="press rounded-full py-1 ps-3 pe-1 hover:text-accent" title={searchMeta[r] ? new Date(searchMeta[r].at).toLocaleString("he-IL") : undefined}>
                        {r}
                        {searchMeta[r] && <span className="ms-1.5 text-[11px] text-muted">{timeAgoHe(searchMeta[r].at)}</span>}
                      </button>
                      <button onClick={() => recentStore.set((x) => x.filter((y) => y !== r))} className="rounded-lg px-2 py-1 text-xs text-muted hover:text-ink" aria-label={`הסרת ״${r}״ מהחיפושים האחרונים`}>
                        ×
                      </button>
                    </span>
                  ))}
                  <button onClick={() => recentStore.set([])} className="px-2 text-xs text-muted hover:text-ink">
                    ניקוי
                  </button>
                </div>
              </div>
            )}
            {popular.length > 0 && (
              <div data-search-popular>
                <p className="mb-1.5 text-xs font-semibold text-muted">החיפושים שלכם שחוזרים הכי הרבה</p>
                <div className="flex flex-wrap gap-1.5">
                  {popular.map(([q, v]) => (
                    <button key={q} onClick={() => submit(q)} className="press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent">
                      {q} <span className="text-xs text-muted">×{v.n}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="mb-1.5 text-xs font-semibold text-muted">נסו למשל</p>
              <div className="flex flex-wrap gap-1.5">
                {EXAMPLES.map((r) => (
                  <button key={r} onClick={() => submit(r)} className="press rounded-lg border border-line px-3 py-1 font-serif hover:border-accent">
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-6">
              <h2 className="font-serif text-2xl font-bold">מחפשים משהו אחר?</h2>
              <NextSteps steps={[
                { href: "/ask", icon: "chat", title: "לשאול שאלה", text: "מה אומר רש״י על..., מה מקור המנהג" },
                { href: "/dictionary", icon: "letters", title: "פירוש של מילה", text: "ארמית, ראשי תיבות ומונחים" },
                { href: "/sifrei/search", icon: "books", title: "בספרי העיון", text: "המאמרים על כל התנ״ך" },
                { href: "/siddur/search", icon: "menorah", title: "בסידור", text: "תפילה או ברכה מסוימת" },
                { href: "/commentators", icon: "people", title: "מפרש", text: "מי הוא, ומתי חי" },
                { href: "/library", icon: "book", title: "ספר", text: "כל הספרייה לפי תחומים" },
              ]} />
            </div>
          </div>
        )}

        {params.q && (
          <p className="mb-2 text-sm">
            <Link href={`/ask?q=${encodeURIComponent(params.q)}`} className="text-gold hover:underline">
              לשאול על ״{params.q}״ — מקורות, מחלוקות ומפרשים
            </Link>
          </p>
        )}
        {params.q && total !== null && !error && (
          <p className="mb-3 text-sm text-muted" aria-live="polite">
            {total === 0 ? (
              <span className="nr" data-no-results>
                <b className="block font-serif text-2xl text-ink">לא נמצאו תוצאות ל״{params.q}״{params.corpus ? ` ב${CORPUS_LABELS[params.corpus]}` : ""}</b>
                <span className="nr-l">
                  {params.exact || params.corpus || params.book ? (
                    <button type="button" onClick={() => setParams((p) => ({ ...p, exact: false, corpus: null, book: undefined }))}><Icon name="search" /><b>להרחיב את החיפוש</b><span>בכל הספרייה, וגם בהטיות של המילים</span></button>
                  ) : (
                    <button type="button" onClick={() => setParams((p) => ({ ...p, commentary: true, spell: true }))}><Icon name="search" /><b>לחפש גם במפרשים</b><span>ובכתיב מלא וחסר</span></button>
                  )}
                  <Link href={`/ask?q=${encodeURIComponent(params.q)}`}><Icon name="chat" /><b>לשאול את זה כשאלה</b><span>זיהוי של מפרש, מושג או מקום</span></Link>
                  <Link href={`/dictionary?q=${encodeURIComponent(params.q)}`}><Icon name="letters" /><b>לפתוח במילון</b><span>פירוש המילה וראשי תיבות</span></Link>
                </span>
              </span>
            ) : (
              <>
                {nextFrom === null ? hits.length.toLocaleString("he") : `${hits.length.toLocaleString("he")}+`} קטעים ל״<b className="text-ink">{params.q}</b>״
                {params.book ? ` ב${BOOKS.find((b) => b.en === params.book)?.he ?? ""}` : params.corpus ? ` ב${CORPUS_LABELS[params.corpus]}` : ""}
                {total > hits.length && <span className="text-xs"> · כל קטע מוצג פעם אחת, גם כשיש לו כמה נוסחים</span>}
                <SaveSearchAlert
                  qs={new URLSearchParams(Object.entries({ q: params.q, corpus: params.corpus ?? "", commentary: params.commentary ? "1" : "", exact: params.exact ? "1" : "", book: params.book ?? "" }).filter(([, v]) => v)).toString()}
                  label={`${params.q}${params.book ? ` · ${BOOKS.find((b) => b.en === params.book)?.he ?? ""}` : params.corpus ? ` · ${CORPUS_LABELS[params.corpus]}` : ""}`}
                  total={total}
                />
                <SaveTopic q={params.q} items={shown.flatMap((h) => (h.studyRef ? [{ ref: h.studyRef, he: h.heRef }] : []))} />
              </>
            )}
          </p>
        )}
        {hits.length > 2 && (
          <label className="mb-4 block" data-within>
            לחפש בתוך התוצאות
            <input type="search" value={within} onChange={(e) => { setWithin(e.target.value); setPeek(null); }} className="mt-1 block min-h-11 w-full max-w-sm rounded-lg border border-line bg-surface px-3" />
            {within.trim() && <span role="status" className="mt-1 block text-sm text-muted">{shown.length ? `${shown.length} מתוך ${hits.length} שנטענו` : "אין כזה בין התוצאות שנטענו"}{nextFrom !== null && <> · <button type="button" className="min-h-8 text-accent underline" onClick={() => submit(`${params.q} ${within.trim()}`)}>לחפש את שניהם בכל הספרייה</button></>}</span>}
          </label>
        )}
        {params.q && <WordSpread q={params.q} />}
        {params.q && <SearchExtras q={params.q} />}
        {hits.length > 0 && (
          <div className="pills mb-3 text-xs" data-corpus-counts>
            {byCorpus.length > 1 &&
              byCorpus.map(([c, n]) =>
                c ? (
                  <button
                    key={c}
                    onClick={() => setFilterCorpus((f) => (f === c ? null : c))}
                    aria-pressed={filterCorpus === c}
                    className={`press rounded-lg border px-2.5 py-0.5 ${filterCorpus === c ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-accent"}`}
                  >
                    {CORPUS_LABELS[c]} · {n}
                  </button>
                ) : (
                  <span key="other" className="px-1 text-muted">
                    אחר · {n}
                  </span>
                ),
              )}
            <button
              onClick={() => {
                downloadText(hitsToCsv(hits), "search-results.csv", "text/csv");
                toast("קובץ CSV ירד", "⬇️");
              }}
              className="press ms-auto rounded-lg border border-line px-2.5 py-0.5 hover:border-accent"
            >
              CSV ({hits.length})
            </button>
            <button
              type="button"
              onClick={() => {
                addToSheet({ kind: "text", title: `חיפוש: ${params.q}`, html: `${shown.length} תוצאות ראשונות — ${location.href}` });
                for (const h of shown.slice(0, 20)) addToSheet({ kind: h.isCommentary ? "comment" : "source", ref: h.ref, heRef: h.heRef, html: h.snippet ?? "" });
                toast(`${Math.min(20, shown.length)} תוצאות נוספו לדף המקורות`, "📄");
              }}
              className="press rounded-lg border border-line px-2.5 py-0.5 hover:border-accent"
              data-search-to-sheet
            >
              הכול לדף ({Math.min(20, shown.length)})
            </button>
            <button type="button" onClick={() => compactStore.set(!compact)} aria-pressed={compact} className="press rounded-lg border border-line px-2.5 py-0.5 hover:border-accent" data-compact-toggle>
              {compact ? "תצוגה מלאה" : "תצוגה צפופה"}
            </button>
            <button type="button" onClick={() => (columnsStore.set(!columns), setPeek(null))} aria-pressed={columns} className="press rounded-lg border border-line px-2.5 py-0.5 hover:border-accent" data-columns-toggle>
              {columns ? "רשימה" : "עמודות לפי תחום"}
            </button>
            <button onClick={() => copyText(location.href, "הקישור לחיפוש הועתק")} className="press rounded-lg border border-line px-2.5 py-0.5 hover:border-accent">
              קישור לחיפוש
            </button>
          </div>
        )}
        {books.length > 1 && (
          <details className="mb-3 rounded-2xl border border-line bg-surface px-3 py-2 text-sm" data-book-filter>
            <summary className="cursor-pointer text-muted">
              לפי ספר ({books.length} ספרים){filterBook ? ` · מסונן: ${books.find((b) => b.en === filterBook)?.he ?? ""}` : ""}
            </summary>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5">
                <span className="text-muted">ספר:</span>
                <select value={filterBook} onChange={(e) => setFilterBook(e.target.value)} className="rounded-lg border border-line bg-bg px-2 py-1">
                  <option value="">כל הספרים ({hits.length})</option>
                  {books.map((b) => (
                    <option key={b.en} value={b.en}>
                      {b.he} ({b.n})
                    </option>
                  ))}
                </select>
              </label>
              {filterBook && (
                <button type="button" onClick={() => setParams((p) => ({ ...p, book: filterBook }))} className="press rounded-lg border border-accent px-3 py-1 text-xs font-semibold text-accent hover:bg-accent-soft" data-search-in-book>
                  חיפוש מלא רק בספר הזה
                </button>
              )}
              <label className="flex items-center gap-1.5">
                <span className="text-muted">סדר:</span>
                <select value={order} onChange={(e) => setOrder(e.target.value as typeof order)} className="rounded-lg border border-line bg-bg px-2 py-1">
                  <option value="relevance">רלוונטיות</option>
                  <option value="books">סדר הספרים</option>
                </select>
              </label>
            </div>
            <ul className="mt-3 space-y-1" aria-label="התפלגות התוצאות לפי ספר">
              {books.slice(0, 12).map((b) => (
                <li key={b.en} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-2">
                  <button type="button" onClick={() => setFilterBook((f) => (f === b.en ? "" : b.en))} className="truncate text-start hover:text-accent hover:underline" aria-pressed={filterBook === b.en}>
                    {b.he}
                  </button>
                  <span className="h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                    <span className="block h-full rounded-full bg-[var(--gold)]" style={{ width: `${(b.n / books[0].n) * 100}%` }} />
                  </span>
                  <span className="text-xs tabular-nums text-muted">{b.n}</span>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-xs text-muted">לפי התוצאות שנטענו עד עכשיו ({hits.length}).</p>
          </details>
        )}
        {error && (
          <div className="rounded-2xl border border-line bg-surface p-4 text-sm">
            <Icon name="warning" /> {error}{" "}
            <button onClick={() => run(params)} className="font-semibold text-accent underline">
              נסו שוב
            </button>
          </div>
        )}

        {columns && shown.length > 0 && <HitColumns hits={shown} q={params.q} />}
        {peek !== null && shown[peek] && <HitPreview hits={shown} at={peek} q={params.q} onAt={setPeek} onClose={closePeek} />}
        <ol className="space-y-3" hidden={columns}>
          {shown.map((h, i) => {
            const corpus = corpusOfStudyRef(h.studyRef);
            const color = corpus ? CORPUS_STYLE[corpus].color : "var(--muted)";
            return (
              <li key={h.ref} data-hit data-now={peek === i || undefined} tabIndex={-1} className={`hit animate-fade-up rounded-e-lg border border-line bg-surface shadow-sm ${compact ? "px-3 py-1.5" : "p-4"} outline-none focus:ring-2 focus:ring-[var(--gold)]`} style={{ ["--i" as string]: Math.min(i, 10), borderInlineStartWidth: 4, borderInlineStartColor: color }}>
                {h.studyRef && !compact && <MiniCover urlRef={h.studyRef} className="hit-c" />}
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-serif text-lg font-bold">
                    {h.heRef}
                    {h.isCommentary && <span className="ms-2 rounded-lg bg-surface-2 px-2 text-[11px] font-normal text-muted">מפרש</span>}
                    {h.score !== undefined && order === "relevance" && (
                      <span className="ms-2 rounded-lg border border-line px-2 text-[11px] font-normal text-muted" title="התאמה יחסית לתוצאה הטובה ביותר" data-hit-score>
                        {Math.round(h.score * 100)}% התאמה
                      </span>
                    )}
                  </p>
                  <span className="flex gap-3 text-xs">
                    {h.studyRef && <HitStudyLink studyRef={h.studyRef} href={withWord(h.studyRef, params.q)} />}
                    {h.studyRef && <button type="button" onClick={() => setPeek(peek === i ? null : i)} aria-pressed={peek === i} className="text-muted hover:text-ink" data-peek-btn aria-label={`הצצה: ${h.heRef}`}>הצצה</button>}
                    <button
                      onClick={() => {
                        addToSheet({ kind: h.isCommentary ? "comment" : "source", ref: h.ref, heRef: h.heRef, html: h.snippet ?? "" });
                        toast("נוסף לדף המקורות", "📄");
                      }}
                      className="text-muted hover:text-ink"
                    >
                      לדף
                    </button>
                    <button onClick={() => copyText(`${plain(h.snippet ?? "")}\n— ${h.heRef}`, "הקטע הועתק")} className="text-muted hover:text-ink" aria-label={`⧉ העתקה: ${h.heRef}`}>
                      ⧉ העתקה
                    </button>
                    <a href={h.sefariaUrl} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink">
                      Sefaria ↗
                    </a>
                  </span>
                </div>
                {h.snippet && <p dir="auto" className={`search-snippet font-serif leading-relaxed ${compact ? "mt-0.5 line-clamp-1 text-sm" : "mt-1.5 text-[1.05rem]"}`} dangerouslySetInnerHTML={{ __html: h.snippet }} />}
                {h.studyRef && !compact && (
                  <div className="mt-1 flex flex-wrap text-xs">
                    <HitWideContext studyRef={h.studyRef} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {loading && (
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted" role="status">
            <span className="h-2 w-2 animate-ping rounded-full bg-accent" /> מחפשים…
          </p>
        )}
        {nextFrom !== null && hits.length > 0 && autoLoads.current < 5 && <AutoMore sentinelRef={sentinelRef} disabled={loading} onMore={() => ((autoLoads.current += 1), run(params, nextFrom))} />}
        {!loading && nextFrom !== null && hits.length > 0 && (
          <div className="mt-5 flex justify-center">
            <button onClick={() => run(params, nextFrom)} className="press rounded-lg border border-line px-5 py-2 text-sm font-semibold hover:border-accent">
              עוד תוצאות
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

function AutoMore({ sentinelRef, disabled, onMore }: { sentinelRef: { current: HTMLDivElement | null }; disabled: boolean; onMore: () => void }) {
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || disabled) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (io.disconnect(), onMore()), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [sentinelRef, disabled, onMore]);
  return <div ref={sentinelRef} aria-hidden data-infinite-sentinel className="h-1" />;
}
