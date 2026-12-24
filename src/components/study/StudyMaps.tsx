"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { MarginKind, MarginNote, SourceSegment } from "@/lib/sefaria";
import { marginMark, pairTurn } from "@/lib/study-maps";
import { createLocalStore } from "@/lib/local-store";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { sefariaSiteUrl } from "@/lib/text-utils";
import { applyDivineName, applyNikud, segNumLabel, type ReaderSettings } from "@/lib/reader";

// ---------------------------------------------------------------------------
// לימוד בזוג על מכשיר אחד
// ---------------------------------------------------------------------------

export interface PairState {
  names: [string, string];
  start: number;
  every: number;
  urlRef: string;
}
export const pairStore = createLocalStore<PairState | null>("sefer:pair", null, (raw) => {
  const p = raw as PairState | null;
  return p && Array.isArray(p.names) && p.names.length === 2 && typeof p.start === "number" ? p : null;
});

export function PairBar({ urlRef, segment }: { urlRef: string; segment: number }) {
  const p = pairStore.use();
  if (!p) return null;
  // בפרק חדש סופרים מתחילתו
  const t = pairTurn(p.names, p.urlRef === urlRef ? p.start : 1, segment, p.every);
  return (
    <p className="no-print sticky top-0 z-[5] mb-3 flex items-center justify-between gap-3 rounded-2xl border border-gold/50 bg-surface px-4 py-2 text-sm shadow-sm" role="status" data-pair-bar>
      <span>
        {t.index === 0 ? <Icon name="letters" /> : <Icon name="letters" />} עכשיו קורא: <b className="font-serif text-lg">{t.name}</b>
        {p.every > 1 && <span className="text-muted"> · עוד {t.left} עד ההחלפה</span>}
      </span>
      <button type="button" onClick={() => pairStore.set(null)} className="text-xs text-muted underline hover:text-ink">
        סיום
      </button>
    </p>
  );
}

// ---------------------------------------------------------------------------
// שולי הדף: עין משפט, מסורת הש״ס, תורה אור
// ---------------------------------------------------------------------------

const MARGIN: Record<MarginKind, { label: string; hint: string }> = {
  ein: { label: "עין משפט נר מצוה", hint: "איפה נפסקה ההלכה — רמב״ם, סמ״ג, טור ושולחן ערוך" },
  mesorat: { label: "מסורת הש״ס", hint: "מקבילות בש״ס, במשנה ובמדרש" },
  torah: { label: "תורה אור", hint: "הפסוקים שמובאים בגמרא" },
};
const marginCache = new Map<string, MarginNote[]>();

export type MarginState = { notes: MarginNote[] | null; error: string | null; retry: () => void };
export function useMargins(urlRef: string, enabled: boolean): MarginState {
  const [state, setState] = useState<{ notes: MarginNote[] | null; error: string | null }>({ notes: null, error: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const hit = marginCache.get(urlRef);
    if (hit) return setState({ notes: hit, error: null });
    let alive = true;
    setState({ notes: null, error: null });
    fetch(`/api/margins/${encodeURIComponent(urlRef)}`)
      .then(async (r) => {
        const d = (await r.json()) as { notes?: MarginNote[]; error?: string };
        if (!r.ok || !d.notes) throw new Error(d.error ?? "הטעינה נכשלה");
        marginCache.set(urlRef, d.notes);
        if (alive) setState({ notes: d.notes, error: null });
      })
      .catch((e: Error) => alive && setState({ notes: null, error: e.message }));
    return () => {
      alive = false;
    };
  }, [urlRef, enabled, attempt]);
  return { ...state, retry: () => setAttempt((a) => a + 1) };
}

/** האותיות הקטנות שליד הקטע, שמפנות לשולי הדף */
export function MarginMarks({ notes, n }: { notes: MarginNote[] | null; n: number }) {
  if (!notes) return null;
  return (
    <>
      {(["ein", "mesorat"] as const).map((k) => {
        const i = notes.filter((x) => x.kind === k && x.n <= n).map((x) => x.n);
        if (!i.includes(n)) return null;
        const mark = marginMark(new Set(i).size - 1);
        return (
          <sup key={k} className="me-1 select-none font-sans text-[0.55em] font-bold text-gold" title={MARGIN[k].label} aria-hidden data-margin-mark={k}>
            {k === "ein" ? mark : `(${mark})`}
          </sup>
        );
      })}
    </>
  );
}

export function MarginNotes({ state, selected, onSelect }: { state: MarginState; selected: number; onSelect: (n: number) => void }) {
  if (state.error)
    return (
      <p className="no-print border-t border-gold/30 px-4 py-2 text-center text-xs text-muted">
        שולי הדף לא נטענו: {state.error}{" "}
        <button type="button" onClick={state.retry} className="underline">
          נסו שוב
        </button>
      </p>
    );
  if (!state.notes?.length) return null;
  return (
    <div className="grid gap-4 border-t border-gold/30 px-4 py-3 text-sm md:grid-cols-3" data-daf-margins>
      {(Object.keys(MARGIN) as MarginKind[]).map((k) => {
        const list = state.notes!.filter((x) => x.kind === k);
        if (!list.length) return null;
        const bySeg = [...new Set(list.map((x) => x.n))];
        return (
          <section key={k} aria-label={MARGIN[k].label} className="min-w-0">
            <h3 className="font-serif font-bold text-gold" title={MARGIN[k].hint}>
              {MARGIN[k].label}
            </h3>
            <ol className="scrollbar-thin mt-1 max-h-48 space-y-1 overflow-y-auto print:max-h-none">
              {bySeg.map((n, i) => (
                <li key={n} className={`rounded-md px-1 ${n === selected ? "seg-selected" : ""}`}>
                  <button type="button" onClick={() => onSelect(n)} className="me-1 font-bold text-gold hover:underline" aria-label={`לקטע ${n} בעמוד`}>
                    {marginMark(i)}
                  </button>
                  {list
                    .filter((x) => x.n === n)
                    .map((x, j) => (
                      <span key={x.ref}>
                        {j > 0 && " · "}
                        {x.studyRef ? (
                          <Link href={studyHref(x.studyRef)} className="hover:text-accent hover:underline">
                            {x.heRef}
                          </Link>
                        ) : (
                          <a href={sefariaSiteUrl(x.ref)} target="_blank" rel="noreferrer" className="hover:text-accent hover:underline">
                            {x.heRef} ↗
                          </a>
                        )}
                      </span>
                    ))}
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ספר פתוח: הפרק הנוכחי והבא זה לצד זה (כשיש מקום)
// ---------------------------------------------------------------------------

const pageCache = new Map<string, SourceSegment[]>();

export function OpenBook({ next, settings, children }: { next: string | null; settings: ReaderSettings; children: ReactNode }) {
  const [segs, setSegs] = useState<SourceSegment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setError(null);
    setSegs(next ? (pageCache.get(next) ?? null) : null);
    if (!next || pageCache.has(next)) return;
    let alive = true;
    fetch(`/api/page/${encodeURIComponent(next)}`)
      .then(async (r) => {
        const d = (await r.json()) as { segments?: SourceSegment[]; error?: string };
        if (!r.ok || !d.segments) throw new Error(d.error ?? "הטעינה נכשלה");
        pageCache.set(next, d.segments);
        if (alive) setSegs(d.segments);
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [next]);
  if (!next) return <>{children}</>;
  return (
    <div className="@container" data-open-book>
      <div className="grid gap-8 @3xl:grid-cols-2">
        <div className="min-w-0">{children}</div>
        <aside aria-label={`העמוד הבא: ${heRefFromUrl(next)}`} className="hidden min-w-0 border-s-2 border-double border-gold/40 ps-6 @3xl:block" data-open-book-next>
          <h2 className="mb-3 text-center font-serif text-xl font-bold">
            <Link href={studyHref(next)} className="hover:underline">
              {heRefFromUrl(next)} ←
            </Link>
          </h2>
          {error && <p className="text-sm text-muted"><Icon name="sad" /> {error}</p>}
          {!segs && !error && <div className="shimmer h-60 rounded-2xl" />}
          {segs?.map((s) => (
            <p key={s.n} className="text-source reader-source mb-3 text-justify">
              <span className="seg-num me-2 rounded-lg bg-surface-2 px-2 py-0.5 align-middle font-sans text-xs text-muted">{segNumLabel(s, settings)}</span>
              <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: applyDivineName(applyNikud(s.html, settings.nikud), settings.godName) }} />
            </p>
          ))}
        </aside>
      </div>
    </div>
  );
}
