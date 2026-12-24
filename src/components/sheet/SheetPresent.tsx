"use client";

import { countOf } from "@/lib/count";
import NoteText from "@/components/ui/NoteText";
import Icon from "@/components/ui/Icon";
import { safeSheetImage } from "@/lib/sheet-extras";

import { useEffect, useRef, useState } from "react";
import type { SheetItem, SourceSheet } from "@/lib/reader";
import { sanitizeHtml } from "@/lib/text-utils";

/** מצב הצגה: מקור אחד בכל שקופית, באותיות גדולות — לשיעור או להקרנה. חיצים/רווח למעבר, Esc ליציאה */
export default function SheetPresent({ sheet, onClose }: { sheet: SourceSheet; onClose: () => void }) {
  const slides: (SheetItem | null)[] = [null, ...sheet.items];
  const [i, setI] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    rootRef.current?.focus();
    rootRef.current?.requestFullscreen?.().catch(() => {});
    const onKey = (e: KeyboardEvent) => {
      // RTL: חץ שמאלה = הבא
      if (["ArrowLeft", "ArrowDown", " ", "PageDown", "Enter"].includes(e.key)) setI((x) => Math.min(slides.length - 1, x + 1));
      else if (["ArrowRight", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) setI((x) => Math.max(0, x - 1));
      else if (e.key === "Home") setI(0);
      else if (e.key === "End") setI(slides.length - 1);
      else if (e.key === "Escape") onClose();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    const onFs = () => !document.fullscreenElement && onClose();
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [slides.length, onClose]);
  const it = slides[i];
  return (
    <div ref={rootRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="מצב הצגה של דף המקורות" className="fixed inset-0 z-[100] flex flex-col bg-bg outline-none" data-sheet-present>
      <div className="flex items-center justify-between px-6 py-3 text-sm text-muted">
        <span>
          {i + 1} / {slides.length}
        </span>
        <span className="hidden sm:inline">← → או רווח למעבר · Esc ליציאה</span>
        <button type="button" onClick={onClose} className="press rounded-lg border border-line px-3 py-1 hover:text-ink" aria-label="יציאה ממצב הצגה">
          ✕ יציאה
        </button>
      </div>
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-6 pb-6" aria-live="polite">
        {it === null ? (
          <div className="text-center">
            <p className="font-serif text-6xl font-black sm:text-7xl">
              <span className="gilt">{sheet.title || "דף מקורות"}</span>
            </p>
            <p className="mt-4 text-xl text-muted">{countOf(sheet.items.filter((x) => x.kind !== "text").length, "מקורות")}</p>
          </div>
        ) : (
          <article key={it.id} className="animate-fade-up w-full max-w-4xl">
            {(it.heRef || it.title) && (
              <p className="mb-4 font-serif text-2xl font-bold sm:text-3xl">
                {it.title}
                {it.title && it.heRef ? " · " : ""}
                {it.heRef}
              </p>
            )}
            <div
              className={`sefaria-html font-serif leading-[1.9] ${it.kind === "text" ? "text-3xl sm:text-4xl" : "text-source text-3xl sm:text-[2.6rem]"}`}
              dangerouslySetInnerHTML={{ __html: it.kind === "text" ? it.html.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!).replace(/\n/g, "<br>") : sanitizeHtml(it.html) }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {safeSheetImage(it.image) && <img src={safeSheetImage(it.image)} alt={it.title || "תמונה"} className="mx-auto mt-4 max-h-[50vh] rounded-2xl" />}
            {it.note && <p className="mt-6 border-s-4 border-gold ps-4 text-xl text-muted"><Icon name="chat" /> <NoteText>{it.note}</NoteText></p>}
          </article>
        )}
      </div>
      <div className="flex justify-center gap-3 pb-5">
        <button type="button" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} className="press rounded-lg border border-line px-5 py-2 disabled:opacity-30">
          → הקודם
        </button>
        <button type="button" onClick={() => setI((x) => Math.min(slides.length - 1, x + 1))} disabled={i === slides.length - 1} className="press rounded-lg bg-accent px-5 py-2 font-bold text-bg disabled:opacity-30">
          הבא ←
        </button>
      </div>
      <div className="h-1 bg-surface-2" aria-hidden>
        <div className="h-full bg-gold transition-all" style={{ width: `${((i + 1) / slides.length) * 100}%` }} />
      </div>
    </div>
  );
}
