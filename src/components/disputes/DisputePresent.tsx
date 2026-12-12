"use client";

import { useEffect, useState } from "react";
import type { DisputeDTO } from "@/lib/disputes";
import { positionColor } from "@/lib/disputes";

type Slide = { kind: string; title: string; body: string; sub?: string; color?: string };

export function disputeSlides(d: DisputeDTO): Slide[] {
  return [
    { kind: "open", title: d.topic, body: d.question, sub: d.heRef },
    ...d.positions.map((p, i) => ({ kind: "pos", title: `${p.label} — ${p.holders.map((h) => h.nameHe).join(", ")}`, body: p.summary, color: positionColor(i) })),
    ...(d.nafkaMina ? [{ kind: "nm", title: "💡 נפקא מינה", body: d.nafkaMina }] : []),
    ...(d.halakha ? [{ kind: "hal", title: "⚖️ להלכה", body: d.halakha }] : []),
  ];
}

/** מצב הצגה לשיעור: מסך מלא, שקופית לכל שיטה, חצים/רווח למעבר, Esc ליציאה */
export default function DisputePresent({ dispute }: { dispute: DisputeDTO }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const slides = disputeSlides(dispute);
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowLeft" || e.key === " " || e.key === "PageDown") setI((x) => Math.min(slides.length - 1, x + 1));
      else if (e.key === "ArrowRight" || e.key === "PageUp") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", on);
    document.documentElement.requestFullscreen?.().catch(() => {});
    return () => {
      window.removeEventListener("keydown", on);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [open, slides.length]);
  const s = slides[i];
  return (
    <>
      <button type="button" onClick={() => (setI(0), setOpen(true))} className="press rounded-full border-2 border-line px-3 py-1.5 text-sm hover:border-accent">
        🎬 מצב הצגה
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={`הצגה: ${dispute.topic}`} className="fixed inset-0 z-[90] flex flex-col bg-bg p-6 sm:p-12" data-present>
          <div className="flex items-center justify-between text-sm text-muted">
            <span>
              {i + 1} / {slides.length} · {dispute.heRef}
            </span>
            <button type="button" onClick={() => setOpen(false)} className="press rounded-full border border-line px-3 py-1" autoFocus>
              ✕ יציאה (Esc)
            </button>
          </div>
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center" aria-live="polite">
            <h2 className="font-serif text-4xl font-bold leading-tight sm:text-6xl" style={s.color ? { borderInlineStart: `10px solid ${s.color}`, paddingInlineStart: "1rem" } : undefined}>
              {s.title}
            </h2>
            {s.sub && <p className="mt-2 text-2xl text-gold">{s.sub}</p>}
            <p className="mt-8 font-serif text-2xl leading-relaxed sm:text-4xl">{s.body}</p>
          </div>
          <div className="flex justify-center gap-3">
            <button type="button" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} className="press rounded-full border-2 border-line px-6 py-2 text-lg disabled:opacity-60">
              → הקודמת
            </button>
            <button type="button" onClick={() => setI((x) => Math.min(slides.length - 1, x + 1))} disabled={i === slides.length - 1} className="press rounded-full bg-accent px-6 py-2 text-lg font-bold text-bg disabled:opacity-60">
              הבאה ←
            </button>
          </div>
        </div>
      )}
    </>
  );
}
