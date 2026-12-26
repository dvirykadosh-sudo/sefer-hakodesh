"use client";

import { useEffect, useState } from "react";
import type { DisputeDTO } from "@/lib/disputes";
import { positionColor } from "@/lib/disputes";

type Slide = { kind: string; title: string; body: string; sub?: string; color?: string };

export function disputeSlides(d: DisputeDTO): Slide[] {
  return [
    { kind: "open", title: d.topic, body: d.question, sub: d.heRef },
    ...d.positions.map((p, i) => ({ kind: "pos", title: `${p.label} — ${p.holders.map((h) => h.nameHe).join(", ")}`, body: p.summary, color: positionColor(i) })),
    ...(d.nafkaMina ? [{ kind: "nm", title: "נפקא מינה", body: d.nafkaMina }] : []),
    ...(d.halakha ? [{ kind: "hal", title: "להלכה", body: d.halakha }] : []),
  ];
}

/** מצב הצגה לשיעור: מסך מלא, שקופית לכל שיטה, חצים/רווח למעבר, Esc ליציאה */
export default function DisputePresent({ dispute }: { dispute: DisputeDTO }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  // בשקופית של שיטה רואים קודם את השם, ורק אחר כך את הדברים
  const [shown, setShown] = useState(false);
  const slides = disputeSlides(dispute);
  const veil = slides[i].kind !== "open" && !shown;
  const fwd = () => { if (veil) setShown(true); else if (i < slides.length - 1) { setI(i + 1); setShown(false); } };
  const back = () => { if (shown && slides[i].kind !== "open") setShown(false); else if (i > 0) { setI(i - 1); setShown(true); } };
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowLeft" || e.key === " " || e.key === "PageDown") fwd();
      else if (e.key === "ArrowRight" || e.key === "PageUp") back();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });
  useEffect(() => {
    if (!open) return;
    document.documentElement.requestFullscreen?.().catch(() => {});
    return () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, [open]);
  const s = slides[i];
  return (
    <>
      <button type="button" onClick={() => (setI(0), setShown(false), setOpen(true))} className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent">
        מצב הצגה
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={`הצגה: ${dispute.topic}`} className="fixed inset-0 z-[90] flex flex-col bg-bg p-6 sm:p-12" data-present>
          <div className="flex items-center justify-between text-sm text-muted">
            <span>
              {i + 1} / {slides.length} · {dispute.heRef}
            </span>
            <button type="button" onClick={() => setOpen(false)} className="press rounded-lg border border-line px-3 py-1" autoFocus>
              ✕ יציאה (Esc)
            </button>
          </div>
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center" aria-live="polite">
            <h2 className="font-serif text-4xl font-bold leading-tight sm:text-6xl" style={s.color ? { borderInlineStart: `10px solid ${s.color}`, paddingInlineStart: "1rem" } : undefined}>
              {s.title}
            </h2>
            {s.sub && <p className="mt-2 text-2xl text-gold">{s.sub}</p>}
            {veil ? <p className="mt-8 text-2xl text-muted" data-veil>מה לדעתכם? חושבים רגע, ואז חושפים.</p> : <p key={i} className="animate-fade-up mt-8 font-serif text-2xl leading-relaxed sm:text-4xl">{s.body}</p>}
          </div>
          <div className="flex justify-center gap-3">
            <button type="button" onClick={back} disabled={i === 0} className="press rounded-lg border border-line px-6 py-2 text-lg disabled:opacity-60">
              → הקודמת
            </button>
            <button type="button" onClick={fwd} disabled={i === slides.length - 1 && !veil} className="press rounded-lg bg-accent px-6 py-2 text-lg font-bold text-bg disabled:opacity-60">
              {veil ? "לחשוף" : "הבאה ←"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
