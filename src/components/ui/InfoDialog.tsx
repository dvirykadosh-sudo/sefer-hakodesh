"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/** חלון מידע ממורכז: Escape ולחיצה בחוץ סוגרים, המיקוד עובר פנימה */
export default function InfoDialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    ref.current?.focus();
    const on = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  // לתוך body: הורה עם backdrop-filter או transform כולא אלמנטים בעמדת fixed
  return createPortal(
    <div className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3" onClick={onClose}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className={`animate-pop scrollbar-thin max-h-[85vh] w-full ${wide ? "max-w-5xl" : "max-w-md"} overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-2xl outline-none`}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-serif text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="press rounded-full border-2 border-line px-3 py-0.5 text-sm hover:border-accent" aria-label="סגירה">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
