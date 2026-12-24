"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useRef, useState } from "react";
import type { StudyText } from "@/lib/sefaria";
import type { ReaderSettings } from "@/lib/reader";
import { displayHtml } from "./SourceText";

/** מצב כרטיסיות: קטע אחד בכל פעם, במסך מלא, מעבר בחיצים */
export default function CardMode({ text, segment, settings, onSelect, onClose }: { text: StudyText; segment: number; settings: ReaderSettings; onSelect: (n: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const s = text.segments.find((x) => x.n === segment) ?? text.segments[0];
  const go = (d: number) => onSelect(Math.min(text.segments.length, Math.max(1, segment + d)));
  useEffect(() => {
    ref.current?.focus();
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" || e.key === " ") (e.preventDefault(), go(1));
      else if (e.key === "ArrowRight") (e.preventDefault(), go(-1));
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`כרטיסיות — ${text.heRef}`} className="fixed inset-0 z-[60] flex flex-col bg-bg/97 p-4 outline-none backdrop-blur sm:p-10" data-card-mode>
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          {text.heRef} · קטע {s.label} מתוך {text.segments.length}
        </span>
        <button type="button" onClick={onClose} className="press rounded-lg border border-line px-3 py-1 hover:border-accent" aria-label="סגירת מצב כרטיסיות">
          ✕ סגירה
        </button>
      </div>
      <div key={s.n} className="animate-pop mx-auto flex w-full max-w-3xl flex-1 items-center">
        <div className="sefer-frame w-full rounded-3xl bg-surface p-6 shadow-2xl sm:p-10">
          <p className="text-source reader-source sefaria-html text-center text-[1.6rem] leading-loose sm:text-[2rem]" dangerouslySetInnerHTML={{ __html: displayHtml(text, s.html, settings, false) }} />
        </div>
      </div>
      <div className="flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} disabled={segment <= 1} className="press rounded-lg border border-line px-5 py-2 text-lg disabled:opacity-30" aria-label="הקטע הקודם">
          →
        </button>
        <span className="tabular-nums text-sm text-muted">
          {segment}/{text.segments.length}
        </span>
        <button type="button" onClick={() => go(1)} disabled={segment >= text.segments.length} className="press rounded-lg bg-accent px-5 py-2 text-lg font-bold text-bg disabled:opacity-30" aria-label="הקטע הבא">
          ←
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-muted">חיצים או רווח למעבר · Esc ליציאה</p>
    </div>
  );
}
