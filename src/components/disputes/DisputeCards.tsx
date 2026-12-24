"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { DisputeDTO } from "@/lib/disputes";
import { positionColor } from "@/lib/disputes";
import { createLocalStore } from "@/lib/local-store";

/** מחלוקות שסומנו "ידעתי" */
export const knownCardsStore = createLocalStore<string[]>("sefer:dispute-cards", [], (raw) => (Array.isArray(raw) ? (raw as string[]) : []));

/** כרטיסיות זיכרון: צד א׳ — השאלה; צד ב׳ — השיטות ומי אמר מה */
export default function DisputeCards({ disputes }: { disputes: DisputeDTO[] }) {
  const known = knownCardsStore.use();
  const [onlyNew, setOnlyNew] = useState(true);
  const deck = useMemo(() => (onlyNew ? disputes.filter((d) => !known.includes(d.id)) : disputes), [disputes, known, onlyNew]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const d = deck.length ? deck[i % deck.length] : null;
  const go = (n: number) => {
    setFlipped(false);
    setI((x) => (x + n + deck.length) % Math.max(1, deck.length));
  };
  return (
    <div className="mt-5" data-cards>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted">
          {known.length} מתוך {disputes.length} סומנו ״ידעתי״
        </span>
        <span className="flex gap-3">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} className="accent-[var(--color-accent)]" />
            רק מה שעוד לא ידעתי
          </label>
          {known.length > 0 && (
            <button type="button" onClick={() => knownCardsStore.set([])} className="text-muted underline">
              איפוס
            </button>
          )}
        </span>
      </div>
      {!d ? (
        <p className="mt-6 rounded-3xl border border-line bg-surface p-8 text-center">עברתם על כל הכרטיסיות! בטלו את הסינון כדי לחזור עליהן.</p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? "הצגת השאלה" : "הצגת התשובה"}
            key={`${d.id}-${flipped}`}
            className="card-turn mt-4 flex min-h-80 w-full flex-col justify-center rounded-2xl border border-gold/50 bg-surface p-7 text-start sm:p-10"
            data-card-side={flipped ? "back" : "front"}
          >
            <p className="text-sm text-muted">
              {d.heRef} · כרטיס {(i % deck.length) + 1} מתוך {deck.length} · {flipped ? "תשובה" : "שאלה — לחצו להפוך"}
            </p>
            <h2 className="mt-3 text-balance font-serif text-3xl font-bold leading-snug sm:text-4xl">{d.topic}</h2>
            {!flipped ? (
              <p className="mt-4 text-xl leading-relaxed">{d.question}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {d.positions.map((p, k) => (
                  <li key={p.id} className="border-s-4 ps-3" style={{ borderColor: positionColor(k) }}>
                    <b>{p.holders.map((h) => h.nameHe).join(", ")}</b>: {p.summary}
                  </li>
                ))}
                {d.halakha && <li className="font-semibold text-gold">להלכה: {d.halakha}</li>}
              </ul>
            )}
          </button>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => go(-1)} className="press rounded-lg border border-line px-4 py-1.5">
              הקודם
            </button>
            <button
              type="button"
              onClick={() => {
                knownCardsStore.set((k) => (k.includes(d.id) ? k : [...k, d.id]));
                if (!onlyNew) go(1);
                else setFlipped(false);
              }}
              className="press rounded-lg bg-accent px-4 py-1.5 font-semibold text-bg"
            >
              ידעתי
            </button>
            <button type="button" onClick={() => go(1)} className="press rounded-lg border border-line px-4 py-1.5">
              עוד לא, הבא
            </button>
          </div>
          <p className="mt-3 text-center text-sm">
            <Link href={`/disputes/${encodeURIComponent(d.id)}`} className="text-accent underline">
              למחלוקת המלאה
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
