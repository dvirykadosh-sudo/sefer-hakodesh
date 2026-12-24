"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useState } from "react";
import type { DisputeDTO } from "@/lib/disputes";
import { positionColor } from "@/lib/disputes";
import { battleRounds } from "@/lib/reading-tools";
import Avatar from "@/components/fun/Avatar";

/**
 * תצוגת "קרב" מונפשת: שתי השיטות נכנסות מהצדדים, ובכל סיבוב מפרש נוסף "נכנס לזירה" עם הציטוט שלו.
 * לא מכריעה — בסוף מוצגים נפקא מינה וההלכה (אם יש).
 */
export default function DisputeBattle({ dispute: d }: { dispute: DisputeDTO }) {
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);
  const sides = d.positions.slice(0, 2);
  const rounds = battleRounds(d);
  const done = round >= rounds.length;
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === " " || e.key === "ArrowLeft" || e.key === "Enter") (e.preventDefault(), setRound((r) => Math.min(rounds.length, r + 1)));
      else if (e.key === "ArrowRight") setRound((r) => Math.max(0, r - 1));
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open, rounds.length]);
  if (sides.length < 2) return null;

  return (
    <>
      <button type="button" onClick={() => (setRound(0), setOpen(true))} className="press rounded-lg border border-line px-3 py-1.5 text-sm hover:border-accent" data-battle-open>
        תצוגת קרב
      </button>
      {open && (
        <div role="dialog" aria-modal aria-label={`קרב השיטות: ${d.topic}`} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" onClick={() => setOpen(false)} data-battle>
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-gold bg-surface p-4 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(false)} aria-label="סגירה" className="absolute end-3 top-3 rounded-lg px-2 text-xl text-muted hover:text-ink">
              ✕
            </button>
            <h2 className="text-center font-serif text-2xl font-bold">{d.topic}</h2>
            <p className="mt-1 text-center text-sm text-muted">{d.question}</p>
            <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-start gap-3">
              {sides.map((p, i) => (
                <div key={p.id} className={`rounded-2xl border p-3 ${i === 0 ? "battle-in-start col-start-1" : "battle-in-end col-start-3"}`} style={{ borderColor: positionColor(i), background: `color-mix(in oklab, ${positionColor(i)} 10%, var(--surface))` }} data-battle-side={i}>
                  <p className="text-center">
                    <span className="inline-block rounded-lg px-3 py-0.5 font-bold text-bg" style={{ background: positionColor(i) }}>
                      {p.label}
                    </span>
                  </p>
                  <p className="mt-1 text-center text-sm">{p.summary}</p>
                  <ul className="mt-3 space-y-2">
                    {rounds.slice(0, round).filter((r) => r.side === i).map((r) => (
                      <li key={r.slug} className="battle-hit rounded-xl bg-surface p-2 text-sm shadow" data-battle-entry>
                        <span className="flex items-center gap-1.5 font-semibold">
                          <Avatar name={r.nameHe} colorKey={r.slug} size="sm" /> {r.nameHe}
                        </span>
                        {r.quote && <q className="mt-1 block font-serif leading-relaxed">{r.quote}</q>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="col-start-2 row-start-1 flex h-full flex-col items-center justify-center">
                <span className="battle-vs flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-black text-bg shadow-lg">VS</span>
              </div>
            </div>
            {done && (d.nafkaMina || d.halakha) && (
              <div className="animate-pop mt-4 space-y-2 rounded-2xl bg-surface-2 p-3 text-sm" data-battle-end>
                {d.nafkaMina && <p><Icon name="bulb" /> <b>נפקא מינה:</b> {d.nafkaMina}</p>}
                {d.halakha && <p><Icon name="scales" /> <b>להלכה:</b> {d.halakha}</p>}
              </div>
            )}
            <div className="mt-4 flex items-center justify-between gap-2">
              <span className="text-xs text-muted" data-battle-round>
                סיבוב {Math.min(round, rounds.length)} מתוך {rounds.length}
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => setRound(0)} className="press rounded-lg border border-line px-3 py-1 text-sm">
                  ↺ מההתחלה
                </button>
                <button type="button" onClick={() => setRound((r) => Math.min(rounds.length, r + 1))} disabled={done} className="press rounded-lg bg-accent px-4 py-1 text-sm font-bold text-bg disabled:opacity-50" data-battle-next>
                  {done ? "הקרב הסתיים" : "סיבוב הבא"}
                </button>
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
