"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * גיליון תחתון לטלפון: מפת המחלוקות והמפרשים נפתחים מעל הטקסט, בלי לאבד את מקום הקריאה.
 * סגירה: גרירת הידית למטה, לחיצה על הרקע, Esc או כפתור הסגירה. המיקוד חוזר לכפתור שפתח.
 */
export default function DepthSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(0);
  const startY = useRef<number | null>(null);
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
  };
  const onMove = (y: number) => {
    if (startY.current === null) return;
    setDrag(Math.max(0, y - startY.current));
  };
  const onEnd = () => {
    if (startY.current === null) return;
    startY.current = null;
    if (drag > 110) close();
    else setDrag(0);
  };

  return (
    <div className="no-print fixed inset-0 z-40">
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${closing ? "opacity-0" : "opacity-100"}`}
        onClick={close}
        aria-hidden
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`sheet-in absolute inset-x-0 bottom-0 flex h-[86dvh] flex-col overflow-hidden rounded-t-3xl border-t-2 border-line bg-bg shadow-2xl outline-none ${drag || startY.current !== null ? "" : "transition-transform duration-200"}`}
        style={{ transform: closing ? "translateY(100%)" : `translateY(${drag}px)` }}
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
          <span className="w-9" />
          <div className="flex flex-col items-center gap-1.5">
            <span className="h-1.5 w-12 rounded-full bg-line" aria-hidden />
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <button onClick={close} aria-label="סגירה" className="press flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted hover:text-ink">
            ✕
          </button>
        </div>
        <div className="min-h-0 flex-1 border-t border-line">{children}</div>
      </div>
    </div>
  );
}
