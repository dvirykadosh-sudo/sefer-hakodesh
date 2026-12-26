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
  // בטלפון גוררים את הידית למטה כדי לסגור
  const grab = (e: React.PointerEvent) => {
    const el = ref.current!, y = e.clientY, id = e.pointerId, t = e.currentTarget;
    t.setPointerCapture(id);
    const mv = (v: Event) => { el.style.translate = `0 ${Math.max(0, (v as PointerEvent).clientY - y)}px`; };
    const up = (v: Event) => { t.removeEventListener("pointermove", mv); if ((v as PointerEvent).clientY - y > 90) closeRef.current(); else el.style.translate = ""; };
    t.addEventListener("pointermove", mv); t.addEventListener("pointerup", up, { once: true }); t.addEventListener("pointercancel", up, { once: true });
  };
  // לתוך body: הורה עם backdrop-filter או transform כולא אלמנטים בעמדת fixed
  return createPortal(
    <div className="sheet-w no-print fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3" onClick={onClose}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className={`animate-pop scrollbar-thin max-h-[85vh] w-full ${wide ? "max-w-5xl" : "max-w-md"} overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-2xl outline-none`}>
        <i className="sheet-g" aria-hidden onPointerDown={grab} />
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-serif text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="press rounded-lg border border-line px-3 py-0.5 text-sm hover:border-accent" aria-label="סגירה">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
