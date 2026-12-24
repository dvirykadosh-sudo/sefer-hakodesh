"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CommentatorGroup, CommentEntry, CommentLink } from "@/lib/sefaria";
import InfoDialog from "@/components/ui/InfoDialog";
import { sefariaSiteUrl } from "@/lib/text-utils";
import { heRefFromUrl, studyHref } from "@/lib/refs";
import { createLocalStore } from "@/lib/local-store";

function CommentBody({ c }: { c: CommentEntry }) {
  return (
    <p className="comment-body text-[0.95rem] leading-relaxed">
      {c.dibur && <b className="font-serif">{c.dibur}. </b>}
      <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: c.bodyHtml }} />
    </p>
  );
}

/** שניים או שלושה מפרשים (או תרגומים) על אותו קטע, זה לצד זה */
export function CompareCommentators({ groups, initial, heRef, sourceHtml, onClose }: { groups: CommentatorGroup[]; initial: string[]; heRef?: string; sourceHtml?: string; onClose: () => void }) {
  const [picked, setPicked] = useState<string[]>(initial);
  const set = (i: number, en: string) => setPicked((p) => p.map((x, j) => (j === i ? en : x)));
  const targumim = groups.filter((g) => g.era === "TARGUM");
  return (
    <InfoDialog title={`השוואת מפרשים${heRef ? ` — ${heRef}` : ""}`} onClose={onClose} wide>
      <div data-compare-commentators>
        {sourceHtml && <p className="text-source sefaria-html mb-3 rounded-2xl bg-accent-soft/60 p-3" dangerouslySetInnerHTML={{ __html: sourceHtml }} />}
        <div className="mb-3 flex flex-wrap gap-2 text-xs">
          {picked.length < 3 && groups.length > picked.length && (
            <button type="button" className="press rounded-lg border border-line px-3 py-1 hover:border-accent" onClick={() => setPicked((p) => [...p, groups.find((g) => !p.includes(g.en))!.en])} data-compare-add>
              + מפרש שלישי
            </button>
          )}
          {picked.length === 3 && (
            <button type="button" className="press rounded-lg border border-line px-3 py-1 hover:border-accent" onClick={() => setPicked((p) => p.slice(0, 2))}>
              − חזרה לשניים
            </button>
          )}
          {targumim.length > 1 && (
            <button type="button" className="press rounded-lg border border-line px-3 py-1 hover:border-accent" onClick={() => setPicked(targumim.slice(0, 3).map((g) => g.en))} data-compare-targumim>
              התרגומים זה מול זה
            </button>
          )}
        </div>
        <div className={`grid gap-3 ${picked.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {picked.map((en, i) => {
            const g = groups.find((x) => x.en === en);
            return (
              <section key={i} aria-label={g?.he} className="min-w-0 rounded-2xl border border-line bg-bg p-3" data-compare-col>
                <label className="sr-only" htmlFor={`cmp-${i}`}>
                  מפרש {i + 1}
                </label>
                <select id={`cmp-${i}`} value={en} onChange={(e) => set(i, e.target.value)} className="mb-2 w-full rounded-lg border border-line bg-surface px-2 py-1 font-serif font-bold">
                  {groups.map((x) => (
                    <option key={x.en} value={x.en} disabled={picked.includes(x.en) && x.en !== en}>
                      {x.he}
                    </option>
                  ))}
                </select>
                <div className="space-y-2">{g?.comments.map((c) => <CommentBody key={c.id} c={c} />)}</div>
              </section>
            );
          })}
        </div>
      </div>
    </InfoDialog>
  );
}

type LinksState = { status: "loading" } | { status: "error"; message: string } | { status: "done"; on: CommentLink[]; cites: CommentLink[] };
const linksCache = new Map<string, { on: CommentLink[]; cites: CommentLink[] }>();

/** מי מצטט את הפירוש, ומי מפרש את הפירוש עצמו (שפתי חכמים על רש״י) */
export function CommentLinks({ refEn }: { refEn: string }) {
  const [state, setState] = useState<LinksState>(() => (linksCache.has(refEn) ? { status: "done", ...linksCache.get(refEn)! } : { status: "loading" }));
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (linksCache.has(refEn)) return;
    let alive = true;
    fetch(`/api/comment-links?ref=${encodeURIComponent(refEn)}`)
      .then(async (r) => {
        const d = (await r.json()) as { on?: CommentLink[]; cites?: CommentLink[]; error?: string };
        if (!r.ok || !d.on || !d.cites) throw new Error(d.error ?? "הטעינה נכשלה");
        linksCache.set(refEn, { on: d.on, cites: d.cites });
        if (alive) setState({ status: "done", on: d.on, cites: d.cites });
      })
      .catch((e: Error) => alive && setState({ status: "error", message: e.message }));
    return () => {
      alive = false;
    };
  }, [refEn, attempt]);
  if (state.status === "loading") return <div className="shimmer mt-2 h-12 rounded-xl" role="status" aria-label="טוען קישורים" />;
  if (state.status === "error")
    return (
      <p className="mt-2 text-xs text-muted">
        <Icon name="sad" /> {state.message}{" "}
        <button type="button" className="underline" onClick={() => (setState({ status: "loading" }), setAttempt((a) => a + 1))}>
          נסו שוב
        </button>
      </p>
    );
  if (!state.on.length && !state.cites.length) return <p className="mt-2 text-xs text-muted">ב-Sefaria אין פירושים על הפירוש הזה ואין מקורות שמקושרים אליו.</p>;
  return (
    <div className="mt-2 space-y-3 rounded-e-lg border-s-4 border-gold/50 bg-bg p-3 text-sm" data-comment-links-panel>
      {state.on.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-gold">פירושים על הפירוש</h3>
          <ul className="scrollbar-thin mt-1 max-h-72 space-y-2 overflow-y-auto">
            {state.on.map((l) => (
              <li key={l.ref}>
                <b className="font-serif">{l.he}: </b>
                <span className="sefaria-html" dangerouslySetInnerHTML={{ __html: l.html! }} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {state.cites.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-gold">מקורות שמקושרים לפירוש ({state.cites.length})</h3>
          <ul className="scrollbar-thin mt-1 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
            {state.cites.map((l) => (
              <li key={l.ref}>
                <a href={sefariaSiteUrl(l.ref)} target="_blank" rel="noreferrer" className="inline-block rounded-lg bg-surface-2 px-2.5 py-0.5 text-xs hover:text-accent">
                  {l.heRef} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** אותו מפרש בקטע הבא שיש לו פירוש, או בפרק הבא */
export function NextFromSame({ he, nextSegment, segLabel, nextUrlRef, onSelectSegment }: { he: string; nextSegment: number | null; segLabel: (n: number) => string; nextUrlRef: string | null; onSelectSegment?: (n: number) => void }) {
  if (!nextSegment && !nextUrlRef) return null;
  return (
    <p className="mt-2 text-xs text-muted" data-next-from-same>
      עוד מ{he}:{" "}
      {nextSegment && onSelectSegment ? (
        <button type="button" onClick={() => onSelectSegment(nextSegment)} className="font-semibold text-accent hover:underline">
          קטע {segLabel(nextSegment)} ←
        </button>
      ) : (
        nextUrlRef && (
          <Link href={studyHref(nextUrlRef)} className="font-semibold text-accent hover:underline">
            {heRefFromUrl(nextUrlRef)} ←
          </Link>
        )
      )}
    </p>
  );
}

// ---------------------------------------------------------------------------
// פירוש בחלון צף — נשאר פתוח גם כשעוברים קטע
// ---------------------------------------------------------------------------

export interface FloatingComment {
  title: string;
  sub: string;
  html: string;
}
const FLOAT_EVENT = "sefer:float-comment";
export const floatComment = (c: FloatingComment) => window.dispatchEvent(new CustomEvent<FloatingComment>(FLOAT_EVENT, { detail: c }));
const floatPos = createLocalStore<{ x: number; y: number }>("sefer:float-pos", { x: 24, y: 96 });

export function FloatingCommentWindow() {
  const [c, setC] = useState<FloatingComment | null>(null);
  const saved = floatPos.use();
  const [pos, setPos] = useState(saved);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setPos(saved), [saved]);
  useEffect(() => {
    const on = (e: Event) => setC((e as CustomEvent<FloatingComment>).detail);
    window.addEventListener(FLOAT_EVENT, on);
    return () => window.removeEventListener(FLOAT_EVENT, on);
  }, []);
  if (!c) return null;
  // תמיד בתוך המסך, גם אחרי שינוי גודל
  const clamp = (p: { x: number; y: number }) => ({ x: Math.max(4, Math.min(window.innerWidth - (box.current?.offsetWidth ?? 320) - 4, p.x)), y: Math.max(4, Math.min(window.innerHeight - 60, p.y)) });
  const at = clamp(pos);
  const move = (dx: number, dy: number) => floatPos.set(clamp({ x: at.x + dx, y: at.y + dy }));
  return (
    <div
      ref={box}
      role="region"
      aria-label={`חלון צף: ${c.title}`}
      className="no-print animate-pop fixed z-40 flex max-h-[60vh] w-[min(22rem,calc(100vw-1rem))] flex-col rounded-2xl border border-accent/50 bg-surface shadow-2xl"
      style={{ insetBlockStart: at.y, insetInlineStart: at.x, resize: "both", overflow: "hidden" }}
      data-floating-comment
    >
      <div className="flex items-center gap-2 border-b border-line px-3 py-2">
        <button
          type="button"
          aria-label="הזזת החלון (חיצים או גרירה)"
          className="min-w-0 flex-1 cursor-move touch-none truncate text-start font-serif font-bold"
          onKeyDown={(e) => {
            const d = ({ ArrowUp: [0, -24], ArrowDown: [0, 24], ArrowRight: [-24, 0], ArrowLeft: [24, 0] } as Record<string, [number, number]>)[e.key];
            if (!d) return;
            e.preventDefault();
            e.stopPropagation();
            move(...d);
          }}
          onPointerDown={(e) => {
            const x0 = e.clientX;
            const y0 = e.clientY;
            const p0 = at;
            // RTL: תזוזה ימינה מקטינה את המרחק מתחילת השורה
            const next = (ev: PointerEvent) => clamp({ x: p0.x - (ev.clientX - x0), y: p0.y + ev.clientY - y0 });
            const onMove = (ev: PointerEvent) => setPos(next(ev));
            const up = (ev: PointerEvent) => {
              window.removeEventListener("pointermove", onMove);
              window.removeEventListener("pointerup", up);
              floatPos.set(next(ev));
            };
            window.addEventListener("pointermove", onMove);
            window.addEventListener("pointerup", up);
          }}
        >
          ⠿ {c.title}
        </button>
        <button type="button" onClick={() => setC(null)} aria-label="סגירת החלון הצף" className="press rounded-lg border border-line px-2 text-sm hover:border-accent">
          ✕
        </button>
      </div>
      <div className="scrollbar-thin overflow-y-auto p-3">
        <p className="text-xs text-muted">{c.sub}</p>
        <div className="comment-body sefaria-html mt-1 leading-relaxed" dangerouslySetInnerHTML={{ __html: c.html }} />
      </div>
    </div>
  );
}
