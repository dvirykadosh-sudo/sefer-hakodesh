"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { StudyText } from "@/lib/sefaria";
import { heatLevels } from "@/lib/reading-tools";
import { stripHtml } from "@/lib/text-utils";
import { addToSheet } from "@/lib/reader";
import { copyText, toast } from "@/lib/toast";
import { dayKey, statsStore } from "@/lib/stats";
import { createLocalStore } from "@/lib/local-store";
import { heRefFromUrl } from "@/lib/refs";
import { displayHtml } from "./SourceText";
import type { ReaderSettings } from "@/lib/reader";

/** מפה מוקטנת של הפרק: תא לכל קטע, צבע לפי כמות הפירושים, סימון מחלוקות, לחיצה = קפיצה */
export function ChapterMap({ text, segment, disputeCounts, onSelect }: { text: StudyText; segment: number; disputeCounts: Record<number, number>; onSelect: (n: number) => void }) {
  if (text.segments.length < 4) return null;
  const counts: Record<number, number> = {};
  for (const s of text.segments) counts[s.n] = (text.commentary[s.n] ?? []).reduce((t, g) => t + g.comments.length, 0) + (text.pending[s.n] ?? []).reduce((t, g) => t + g.refs.length, 0);
  const levels = heatLevels(counts, text.segments.length);
  return (
    <div className="no-print flex h-3 w-full gap-px bg-bg px-px" role="group" aria-label="מפת הפרק: כמות הפירושים והמחלוקות בכל קטע" data-chapter-map>
      {text.segments.map((s, i) => (
        <button
          key={s.n}
          type="button"
          onClick={() => onSelect(s.n)}
          aria-label={`קטע ${s.label}: ${counts[s.n] ?? 0} פירושים${disputeCounts[s.n] ? `, ${disputeCounts[s.n]} מחלוקות` : ""}`}
          title={`${s.label} · ${counts[s.n] ?? 0} פירושים${disputeCounts[s.n] ? ` · ${disputeCounts[s.n]}` : ""}`}
          className={`heat-cell heat-${levels[i]} relative min-w-0 flex-1 ${s.n === segment ? "outline outline-2 outline-ink" : ""}`}
          data-heat={levels[i]}
        >
          {disputeCounts[s.n] ? <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gold" data-map-dispute /> : null}
        </button>
      ))}
    </div>
  );
}

/** סרגל צף לבחירה מרובה: העתקה, לדף המקורות, ביטול */
export function MultiSelectBar({ text, heRef, picked, onClear }: { text: StudyText; heRef: string; picked: Set<number>; onClear: () => void }) {
  const segs = text.segments.filter((s) => picked.has(s.n));
  const range = segs.length ? (segs.length === 1 ? segs[0].label : `${segs[0].label}–${segs[segs.length - 1].label}`) : "";
  return (
    <div role="region" aria-label="בחירה מרובה" className="no-print animate-pop fixed bottom-32 left-1/2 lg:bottom-20 z-40 flex -translate-x-1/2 flex-wrap items-center gap-2 rounded-lg border border-accent bg-surface px-4 py-2 text-sm shadow-2xl lg:bottom-6" data-multi-bar>
      <span className="font-semibold" aria-live="polite">
        <Icon name="checkCircle" /> {segs.length === 1 ? "קטע אחד נבחר" : `${segs.length} קטעים נבחרו`}{range ? ` (${range})` : ""}
      </span>
      <button
        type="button"
        disabled={!segs.length}
        onClick={() => copyText(`${segs.map((s) => stripHtml(s.html)).join("\n")}\n(${heRef}, ${range})`, segs.length === 1 ? "הקטע הועתק" : `הועתקו ${segs.length} קטעים`)}
        className="press rounded-lg border border-line px-3 py-1 hover:border-accent disabled:opacity-40"
        data-multi-copy
      >
        העתקה
      </button>
      <button
        type="button"
        disabled={!segs.length}
        onClick={() => {
          for (const s of segs) addToSheet({ kind: "source", ref: s.ref, heRef: `${heRef}, ${s.label}`, html: s.html });
          toast(segs.length === 1 ? "הקטע נוסף לדף המקורות" : `${segs.length} קטעים נוספו לדף המקורות`, "📄");
        }}
        className="press rounded-lg border border-line px-3 py-1 hover:border-accent disabled:opacity-40"
        data-multi-sheet
      >
        לדף המקורות
      </button>
      <button type="button" onClick={onClear} className="press rounded-lg px-2 py-1 text-muted hover:text-ink" aria-label="סיום הבחירה המרובה">
        ✕
      </button>
      <span className="hidden text-xs text-muted sm:inline">לחיצה מוסיפה/מסירה · Shift+לחיצה בוחר טווח</span>
    </div>
  );
}

/** יעד יומי בדקות (0 = כבוי) */
export const dailyGoalStore = createLocalStore<number>("sefer:daily-goal", 0, (raw) => (typeof raw === "number" && raw >= 0 && raw <= 600 ? raw : 0));

/** טבעת התקדמות ליעד היומי בכותרת */
export function GoalRing() {
  const goal = dailyGoalStore.use();
  const stats = statsStore.use();
  const today = stats.minutes?.[dayKey()] ?? 0;
  const set = () => {
    const raw = window.prompt("יעד לימוד יומי בדקות (0 לכיבוי):", String(goal || 20));
    if (raw === null) return;
    const n = Math.round(Number(raw));
    if (!Number.isFinite(n) || n < 0 || n > 600) return toast("מספר דקות לא תקין", "⚠️");
    dailyGoalStore.set(n);
    toast(n ? `היעד היומי: ${n} דקות` : "היעד היומי כבוי", "🎯");
  };
  if (!goal)
    return (
      <button type="button" onClick={set} className="press hidden h-8 items-center rounded-lg border border-line px-2 text-[11px] text-muted hover:border-accent md:flex" title="הגדרת יעד לימוד יומי" data-goal-set>
        יעד
      </button>
    );
  const frac = Math.min(1, today / goal);
  const r = 13;
  const c = 2 * Math.PI * r;
  return (
    <button type="button" onClick={set} className="press relative flex h-8 w-8 items-center justify-center" title={`היום: ${today} מתוך ${goal} דקות (לחיצה לשינוי היעד)`} aria-label={`יעד יומי: ${today} מתוך ${goal} דקות`} data-goal-ring>
      <svg viewBox="0 0 32 32" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="16" cy="16" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="4" />
        <circle cx="16" cy="16" r={r} fill="none" stroke={frac >= 1 ? "var(--c-mishnah)" : "var(--gold)"} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${c * frac} ${c}`} className="transition-all duration-700" />
      </svg>
      <span className="relative text-[10px] font-bold">{frac >= 1 ? "✓" : today}</span>
    </button>
  );
}

/** סרגל דפים/פרקים: גלגלת לכל יחידות הספר */
export function UnitSlider({ units, current, navHref }: { units: string[]; current: string; navHref: (r: string) => string }) {
  const idx = Math.max(0, units.indexOf(current));
  const [v, setV] = useState(idx);
  useEffect(() => setV(idx), [idx]);
  if (units.length < 3) return null;
  const target = units[v];
  return (
    <div className="no-print mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2 text-sm" data-unit-slider>
      <label htmlFor="unit-slider" className="shrink-0 text-muted">
        גלגלת:
      </label>
      <input
        id="unit-slider"
        type="range"
        min={0}
        max={units.length - 1}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="min-w-0 flex-1 accent-[var(--color-accent)]"
        style={{ direction: "rtl" }}
        aria-valuetext={heRefFromUrl(target)}
      />
      <span className="w-28 shrink-0 truncate font-serif font-semibold">{heRefFromUrl(target)}</span>
      {v !== idx && (
        <Link href={navHref(target)} className="press rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-bg" data-unit-go>
          מעבר ←
        </Link>
      )}
    </div>
  );
}

/** כתוביות גדולות בזמן הקראה */
export function Captions({ html }: { html: string }) {
  return (
    <div aria-hidden className="no-print pointer-events-none fixed inset-x-0 bottom-36 z-30 mx-auto max-w-4xl px-4 lg:bottom-24" data-captions>
      <p className="text-source rounded-2xl bg-black/80 px-5 py-3 text-center text-2xl leading-relaxed text-white shadow-2xl sm:text-3xl">{stripHtml(html)}</p>
    </div>
  );
}

/** "שמע בלבד": מסך כהה עם עצירה בלבד (חוסך סוללה ומסיח פחות) */
export function AudioOnly({ label, onStop, onExit }: { label: string; onStop: () => void; onExit: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div role="dialog" aria-modal="true" aria-label="מצב שמע בלבד" className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-black text-neutral-400" data-audio-only>
      <p className="text-sm"><Icon name="sound" /> {label}</p>
      <button ref={ref} type="button" onClick={onStop} className="press rounded-lg border border-neutral-600 px-8 py-4 text-2xl text-neutral-200">
        ■ עצירה
      </button>
      <button type="button" onClick={onExit} className="text-sm underline">
        חזרה למסך
      </button>
    </div>
  );
}

/** זכוכית מגדלת: המילה שמתחת לעכבר מוצגת בגדול בבועה מעליה */
export function WordMagnifier({ rootRef }: { rootRef: { current: HTMLElement | null } }) {
  const [bubble, setBubble] = useState<{ word: string; x: number; y: number } | null>(null);
  useEffect(() => {
    // מאזינים למסמך כולו: הטקסט נטען אחרי ההרכבה, ו-rootRef עשוי עוד להיות ריק
    const root = document;
    let raf = 0;
    const move = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const target = e.target as HTMLElement | null;
        const scope = rootRef.current;
        if (!target?.closest(".text-source") || target.closest("[data-magnifier]") || (scope && !scope.contains(target))) return setBubble(null);
        const doc = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null; caretRangeFromPoint?: (x: number, y: number) => Range | null };
        const pos = doc.caretPositionFromPoint?.(e.clientX, e.clientY);
        const range = pos ? null : doc.caretRangeFromPoint?.(e.clientX, e.clientY);
        const node = pos?.offsetNode ?? range?.startContainer;
        const off = pos?.offset ?? range?.startOffset ?? 0;
        const t = node?.nodeType === Node.TEXT_NODE ? node.textContent ?? "" : "";
        if (!t) return setBubble(null);
        let a = off;
        let b = off;
        while (a > 0 && !/\s/.test(t[a - 1])) a--;
        while (b < t.length && !/\s/.test(t[b])) b++;
        const word = t.slice(a, b).trim();
        if (!word) return setBubble(null);
        setBubble({ word, x: e.clientX, y: e.clientY });
      });
    };
    const leave = () => setBubble(null);
    root.addEventListener("mousemove", move);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => (cancelAnimationFrame(raf), root.removeEventListener("mousemove", move), document.documentElement.removeEventListener("mouseleave", leave));
  }, [rootRef]);
  if (!bubble) return null;
  return (
    <div aria-hidden className="text-source pointer-events-none fixed z-50 -translate-x-1/2 rounded-2xl border border-gold bg-surface px-4 py-1 text-4xl shadow-2xl" style={{ left: bubble.x, top: Math.max(8, bubble.y - 90) }} data-magnifier>
      {bubble.word}
    </div>
  );
}
