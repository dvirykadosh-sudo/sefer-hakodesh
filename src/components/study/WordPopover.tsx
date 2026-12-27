"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { StudyText, WordEntry } from "@/lib/sefaria";
import Link from "next/link";
import { posHe } from "@/lib/grammar";
import NameInfo from "./NameInfo";
import { isName } from "./WordPaint";
import WordExtras from "./WordExtras";
import { settingsStore } from "@/lib/reader";
import { noteWord } from "@/lib/my-words";
import { normalizeHebrew } from "@/lib/text-utils";

interface Lookup {
  word: string;
  x: number;
  y: number;
  state: "loading" | "done" | "error";
  entries: WordEntry[];
  ref: string;
}

/** מה אומרים מפרשי הקטע על המילה הזאת דווקא: פירושים שהדיבור המתחיל שלהם קצר וכולל אותה */
function inPlace(text: StudyText | undefined, ref: string, word: string): { he: string; dibur: string; plain: string }[] {
  const n = text?.segments.find((s) => s.ref === ref)?.n;
  if (!text || !n) return [];
  const w = normalizeHebrew(word);
  return (text.commentary[n] ?? [])
    .flatMap((g) => g.comments.map((c) => ({ he: g.he, dibur: c.dibur ?? "", plain: c.plain })))
    .filter((c) => {
      const d = normalizeHebrew(c.dibur).split(" ");
      return d.length <= 5 && d.includes(w);
    })
    .slice(0, 4);
}

const HEB_WORD = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u05D0-\u05EA\u200D\u034F"״'׳]+/g;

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
export default function WordPopover({ rootRef, dictionaryMode, text }: { rootRef: RefObject<HTMLElement | null>; dictionaryMode: boolean; text?: StudyText }) {
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const english = settingsStore.use().dictEnglish !== false;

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
    const pos = { word, x: p.x, y: p.y, ref };
    setWide(false);
    const hit = cache.get(key);
    if (hit) return setLookup({ ...pos, state: "done", entries: hit });
    setLookup({ ...pos, state: "loading", entries: [] });
    try {
      const res = await fetch(`/api/word?w=${encodeURIComponent(word)}&ref=${encodeURIComponent(ref)}`);
      if (!res.ok) throw new Error();
      const { entries } = (await res.json()) as { entries: WordEntry[] };
      cache.set(key, entries);
      noteWord(word, entries.flatMap((e) => e.definitions), ref);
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
  const here = inPlace(text, lookup.ref, lookup.word);
  const W = Math.min(wide ? 640 : 340, window.innerWidth - 16);
  const left = Math.max(8, Math.min(lookup.x - W / 2, window.innerWidth - W - 8));
  const below = lookup.y < window.innerHeight * 0.55;
  const style = wide ? { left: (window.innerWidth - W) / 2, top: "8vh" } : below ? { left, top: lookup.y + 18 } : { left, bottom: window.innerHeight - lookup.y + 18 };

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-label={`פירוש המילה ${lookup.word}`}
      className={`animate-pop fixed z-50 ${wide ? "max-h-[84vh]" : "max-h-[50vh]"} overflow-y-auto rounded-2xl border border-accent bg-surface p-4 text-sm shadow-2xl scrollbar-thin`}
      style={{ ...style, width: W }}
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="font-serif text-xl font-bold">{lookup.word}</p>
        <span className="flex gap-1">
          <button type="button" onClick={() => setWide((v) => !v)} aria-pressed={wide} className="min-h-8 rounded px-2 text-xs text-muted hover:text-ink" data-word-wide>{wide ? "חלון קטן" : "חלון מורחב"}</button>
          <button onClick={() => setLookup(null)} aria-label="סגירה" className="min-h-8 min-w-8 text-muted hover:text-ink">✕</button>
        </span>
      </div>
      {here.length > 0 && (
        <div className="mb-3 rounded-lg bg-accent-soft p-2" data-word-in-place>
          <p className="text-xs text-muted">במקום הזה</p>
          {here.map((c, i) => <p key={i}><b>{c.he}:</b> <span className="font-serif">{c.plain.length > (wide ? 600 : 160) ? `${c.plain.slice(0, wide ? 600 : 160)}…` : c.plain}</span></p>)}
        </div>
      )}
      {text?.corpus === "TANAKH" && isName(lookup.word) && <NameInfo word={lookup.word} />}
      {lookup.state === "done" && <WordExtras word={lookup.word} entries={lookup.entries} />}
      {lookup.state === "loading" && (
        <div className="space-y-2">
          <div className="shimmer h-4 rounded" />
          <div className="shimmer h-4 w-3/4 rounded" />
        </div>
      )}
      {lookup.state === "error" && <p className="text-muted">לא הצלחנו לטעון את המילון כרגע. נסו שוב בעוד רגע.</p>}
      {lookup.state === "done" && !lookup.entries.length && <p className="text-muted">לא נמצא ערך במילוני Sefaria למילה זו.</p>}
      <ul className="space-y-3">
        {(wide ? lookup.entries : lookup.entries.slice(0, 6)).map((w, i) => (
          <li key={i} className="border-b border-line pb-2 last:border-0">
            <p className="flex items-baseline justify-between gap-2">
              <b className="font-serif text-lg">{w.headword}</b>
              <span className="rounded-lg bg-surface-2 px-2 py-0.5 text-[11px] text-muted">{w.lexicon}</span>
            </p>
            {w.morphology && <p className="text-xs text-muted" dir="auto">{posHe(w.morphology) ?? w.morphology}</p>}
            <ol className="mt-1 list-decimal space-y-1 ps-5" dir="auto">
              {w.definitions.filter((d) => english || /[א-ת]/.test(d)).map((d, j) => (
                <li key={j} className="text-start text-[13px] leading-snug" dangerouslySetInnerHTML={{ __html: d }} />
              ))}
            </ol>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-1"><input type="checkbox" checked={english} onChange={(e) => settingsStore.set((s) => ({ ...s, dictEnglish: e.target.checked }))} /> הגדרות באנגלית</label>
        <Link href={`/dictionary?q=${encodeURIComponent(lookup.word.replace(/[\u0591-\u05C7]/g, ""))}`} className="text-accent hover:underline">לדף המילון</Link>
        <Link href="/words/mine" className="text-accent hover:underline">המילון שלי</Link>
      </p>
      <p className="mt-2 text-[11px] text-muted">מקור: מילוני Sefaria (ג׳סטרו, קליין ועוד). טיפ: הפעילו ללחיצה אחת.</p>
    </div>
  );
}
