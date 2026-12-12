"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { WordEntry } from "@/lib/sefaria";

interface Lookup {
  word: string;
  x: number;
  y: number;
  state: "loading" | "done" | "error";
  entries: WordEntry[];
}

const HEB_WORD = /[ְ-ת׳״"'׳״]+/g;

/** המילה שתחת הנקודה (x,y) — דרך caretRangeFromPoint / caretPositionFromPoint */
function wordAtPoint(x: number, y: number): string | null {
  const d = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  let node: Node | null = null;
  let offset = 0;
  const pos = d.caretPositionFromPoint?.(x, y);
  if (pos) {
    node = pos.offsetNode;
    offset = pos.offset;
  } else {
    const r = d.caretRangeFromPoint?.(x, y);
    if (r) {
      node = r.startContainer;
      offset = r.startOffset;
    }
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return null;
  const t = node.textContent ?? "";
  for (const m of t.matchAll(HEB_WORD)) {
    const start = m.index ?? 0;
    if (offset >= start && offset <= start + m[0].length) return m[0];
  }
  return null;
}

const cache = new Map<string, WordEntry[]>();

/**
 * מילון צף: לחיצה כפולה על מילה (או לחיצה רגילה במצב מילון) מציגה את ערכה במילוני Sefaria,
 * בהקשר הקטע (lookup_ref) — כך שמילה ארמית בגמרא תקבל את פירוש ג׳סטרו המתאים.
 */
export default function WordPopover({ rootRef, dictionaryMode }: { rootRef: RefObject<HTMLElement | null>; dictionaryMode: boolean }) {
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // המילה נלכדת כבר בלחיצה הראשונה: הלחיצה בוחרת קטע ומזיזה את הפריסה, כך שבלחיצה השנייה המילה כבר לא באותו מקום
  const pressRef = useRef<{ word: string; ref: string; x: number; y: number; t: number } | null>(null);

  const capture = useCallback((e: MouseEvent) => {
    const host = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-ref]");
    const raw = host ? wordAtPoint(e.clientX, e.clientY) : null;
    const word = raw?.replace(/[^\u05B0-\u05EA]/g, "");
    pressRef.current = host && word && word.replace(/[\u05B0-\u05C7]/g, "").length >= 2 ? { word, ref: host.dataset.ref ?? "", x: e.clientX, y: e.clientY, t: performance.now() } : null;
  }, []);

  const open = useCallback(async (e: MouseEvent, fresh = false) => {
    if (fresh) capture(e);
    const p = pressRef.current;
    if (!p || performance.now() - p.t > 900) return;
    window.getSelection()?.removeAllRanges();
    const { word } = p;
    const ref = p.ref;
    const key = `${word}|${ref}`;
    const pos = { word, x: p.x, y: p.y };
    const hit = cache.get(key);
    if (hit) return setLookup({ ...pos, state: "done", entries: hit });
    setLookup({ ...pos, state: "loading", entries: [] });
    try {
      const res = await fetch(`/api/word?w=${encodeURIComponent(word)}&ref=${encodeURIComponent(ref)}`);
      if (!res.ok) throw new Error();
      const { entries } = (await res.json()) as { entries: WordEntry[] };
      cache.set(key, entries);
      setLookup((l) => (l?.word === word ? { ...l, state: "done", entries } : l));
    } catch {
      setLookup((l) => (l?.word === word ? { ...l, state: "error" } : l));
    }
  }, [capture]);

  useEffect(() => {
    // מאזינים על המסמך ובודקים שהלחיצה בתוך אזור הקריאה — עמיד להחלפת פריסה (מובייל/דסקטופ)
    const inside = (e: MouseEvent) => !!rootRef.current?.contains(e.target as Node);
    const onDown = (e: MouseEvent) => e.detail === 1 && inside(e) && capture(e);
    const onDbl = (e: MouseEvent) => inside(e) && void open(e);
    const onClick = (e: MouseEvent) => {
      if (dictionaryMode && e.detail === 1 && inside(e) && !window.getSelection()?.toString()) void open(e, true);
    };
    document.addEventListener("mousedown", onDown, true);
    document.addEventListener("dblclick", onDbl);
    document.addEventListener("click", onClick);
    rootRef.current?.classList.toggle("dict-mode", dictionaryMode);
    return () => {
      document.removeEventListener("mousedown", onDown, true);
      document.removeEventListener("dblclick", onDbl);
      document.removeEventListener("click", onClick);
    };
  }, [rootRef, open, capture, dictionaryMode]);

  useEffect(() => {
    if (!lookup) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof MouseEvent && boxRef.current?.contains(e.target as Node)) return;
      setLookup(null);
    };
    const t = setTimeout(() => {
      document.addEventListener("mousedown", close);
      document.addEventListener("keydown", close);
    }, 0);
    // לחיצה על מילה גם בוחרת את הקטע וגוללת אליו בעדינות — לא סוגרים בגלילה של השנייה הראשונה
    const openedAt = performance.now();
    const onScroll = () => performance.now() - openedAt > 1200 && setLookup(null);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [lookup]);

  if (!lookup) return null;
  const W = 340;
  const left = Math.max(8, Math.min(lookup.x - W / 2, window.innerWidth - W - 8));
  const below = lookup.y < window.innerHeight * 0.55;
  const style = below ? { left, top: lookup.y + 18 } : { left, bottom: window.innerHeight - lookup.y + 18 };

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-label={`פירוש המילה ${lookup.word}`}
      className="animate-pop fixed z-50 max-h-[50vh] overflow-y-auto rounded-2xl border-2 border-accent bg-surface p-4 text-sm shadow-2xl scrollbar-thin"
      style={{ ...style, width: W }}
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="font-serif text-xl font-bold">{lookup.word}</p>
        <button onClick={() => setLookup(null)} aria-label="סגירה" className="text-muted hover:text-ink">✕</button>
      </div>
      {lookup.state === "loading" && (
        <div className="space-y-2">
          <div className="shimmer h-4 rounded" />
          <div className="shimmer h-4 w-3/4 rounded" />
        </div>
      )}
      {lookup.state === "error" && <p className="text-muted">לא הצלחנו לטעון את המילון כרגע. נסו שוב בעוד רגע.</p>}
      {lookup.state === "done" && !lookup.entries.length && <p className="text-muted">לא נמצא ערך במילוני Sefaria למילה זו.</p>}
      <ul className="space-y-3">
        {lookup.entries.map((w, i) => (
          <li key={i} className="border-b border-dashed border-line pb-2 last:border-0">
            <p className="flex items-baseline justify-between gap-2">
              <b className="font-serif text-lg">{w.headword}</b>
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-muted">{w.lexicon}</span>
            </p>
            {w.morphology && <p className="text-xs text-muted" dir="ltr">{w.morphology}</p>}
            <ol className="mt-1 list-decimal space-y-1 ps-5" dir="ltr">
              {w.definitions.map((d, j) => (
                <li key={j} className="text-start text-[13px] leading-snug" dangerouslySetInnerHTML={{ __html: d }} />
              ))}
            </ol>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-muted">מקור: מילוני Sefaria (ג׳סטרו, קליין ועוד). טיפ: הפעילו 📚 ללחיצה אחת.</p>
    </div>
  );
}
