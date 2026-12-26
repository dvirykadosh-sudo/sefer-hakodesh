"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createLocalStore } from "@/lib/local-store";
import { haptic } from "@/lib/reader";

/** נמוך: הפסוק נשאר גלוי מעל. אמצעי: רגיל. מלא: כל המסך */
const HEIGHTS = [46, 74, 95] as const, NAMES = ["נמוך", "אמצעי", "מלא"];
const heightStore = createLocalStore<number>("sefer:sheet-height", 1, (r) => (r === 0 || r === 1 || r === 2 ? r : 1));

/**
 * גיליון תחתון לטלפון: מפת המחלוקות והמפרשים נפתחים מעל הטקסט, בלי לאבד את מקום הקריאה.
 * שלושה גבהים: גוררים את הידית למעלה או למטה, או לוחצים עליה. סגירה: גרירה למטה, החלקה ימינה, לחיצה על הרקע, Esc או כפתור הסגירה. המיקוד חוזר לכפתור שפתח.
 */
export default function DepthSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(0);
  const startY = useRef<number | null>(null);
  const level = heightStore.use(), moved = useRef(false), swipe = useRef<[number, number, number]>([0, 0, 0]);
  const setLevel = (n: number) => { heightStore.set(() => n); haptic(12); };
  const [closing, setClosing] = useState(false);

  const close = () => {
    setClosing(true);
    setTimeout(onClose, 200);
  };

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      } else if (e.key === "Tab" && sheetRef.current) {
        // מלכודת מיקוד פשוטה בתוך הגיליון
        const f = sheetRef.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onStart = (y: number) => {
    startY.current = y;
    moved.current = false;
  };
  const onMove = (y: number) => {
    if (startY.current === null) return;
    const d = y - startY.current;
    if (Math.abs(d) > 6) moved.current = true;
    setDrag(d);
  };
  const onEnd = () => {
    if (startY.current === null) return;
    startY.current = null;
    // הגובה הקרוב ביותר למקום שבו שחררו
    const h = HEIGHTS[level] - (drag / window.innerHeight) * 100;
    setDrag(0);
    if (!moved.current) return;
    if (h < 28) return close();
    const to = HEIGHTS.reduce((b, x, i) => (Math.abs(x - h) < Math.abs(HEIGHTS[b] - h) ? i : b), 0);
    if (to !== level) setLevel(to);
  };

  return (
    <div className="no-print fixed inset-0 z-40">
      <div
        className={`absolute inset-0 transition-[opacity,background-color] duration-200 ${level === 0 ? "bg-black/15" : "bg-black/40"} ${closing ? "opacity-0" : "opacity-100"}`}
        onClick={close}
        aria-hidden
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`sheet-in absolute inset-x-0 bottom-0 flex flex-col overflow-hidden rounded-t-3xl border-t-2 border-line bg-bg shadow-2xl outline-none ${drag || startY.current !== null ? "" : "transition-transform duration-200"}`}
        data-sheet-level={level}
        style={{ height: `min(97dvh, calc(${HEIGHTS[level]}dvh - ${drag}px))`, transition: startY.current !== null ? "none" : "height .28s cubic-bezier(.2,.9,.3,1), transform .2s", transform: closing ? "translateY(100%)" : undefined }}
        onTouchStart={(e) => { swipe.current = [e.touches[0].clientX, e.touches[0].clientY, Date.now()]; }}
        onTouchEnd={(e) => { const [x, y, t] = swipe.current, dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Date.now() - t < 500 && dx > 80 && Math.abs(dy) < dx * 0.45 && !(e.target as Element).closest("input, select, textarea, .overflow-x-auto")) { haptic(12); close(); } }}
      >
        <div
          className="flex shrink-0 cursor-grab touch-none items-center justify-between gap-3 px-4 pb-2 pt-2"
          onTouchStart={(e) => onStart(e.touches[0].clientY)}
          onTouchMove={(e) => onMove(e.touches[0].clientY)}
          onTouchEnd={onEnd}
          onPointerDown={(e) => e.pointerType === "mouse" && onStart(e.clientY)}
          onPointerMove={(e) => e.pointerType === "mouse" && onMove(e.clientY)}
          onPointerUp={onEnd}
        >
          <span className="flex w-9 flex-col items-center gap-1" aria-hidden>{[2, 1, 0].map((i) => <i key={i} className={`h-1 w-3 rounded-full ${i === level ? "bg-accent" : "bg-line"}`} />)}</span>
          <div className="flex flex-col items-center gap-1.5">
            <button type="button" className="grid h-6 w-20 place-items-center" aria-label={`גובה הגיליון: ${NAMES[level]}. לחיצה מחליפה גובה`} onClick={() => { if (!moved.current) setLevel((level + 1) % 3); }} data-sheet-grip><span className="h-1.5 w-12 rounded-full bg-muted/60" aria-hidden /></button>
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <button onClick={close} aria-label="סגירה" className="press flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted hover:text-ink">
            ✕
          </button>
        </div>
        <div className="min-h-0 flex-1 border-t border-line">{children}</div>
      </div>
    </div>
  );
}
