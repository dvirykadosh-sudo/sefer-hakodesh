"use client";

import { useEffect, useState } from "react";
import { GLOSS_KIND_LABELS, glossaryQuestion, type GlossKind } from "@/data/glossary";
import { createLocalStore } from "@/lib/local-store";

const bestStore = createLocalStore<number>("sefer:glossary-quiz-best", 0, (raw) => (typeof raw === "number" ? raw : 0));
type Q = ReturnType<typeof glossaryQuestion>;

/** חידון מילים: ראשי תיבות, מונחים וארמית — רצף תשובות נכונות ושיא אישי */
export default function GlossaryQuiz() {
  const [kind, setKind] = useState<GlossKind | "">("");
  const [q, setQ] = useState<Q | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const best = bestStore.use();
  useEffect(() => setQ(glossaryQuestion(Math.random, kind || undefined)), [kind]);
  if (!q) return null;
  const next = () => {
    setPicked(null);
    setQ(glossaryQuestion(Math.random, kind || undefined));
  };
  return (
    <section className="mt-10 rounded-3xl border-2 border-line bg-surface p-5" aria-labelledby="gq-h" data-glossary-quiz>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="gq-h" className="font-serif text-2xl font-bold">
          🎯 חידון מילים
        </h2>
        <p className="text-sm text-muted" aria-live="polite">
          רצף: <b>{streak}</b> · שיא: <b>{best}</b>
        </p>
      </div>
      <div role="group" aria-label="סוג המילים" className="mt-2 flex flex-wrap gap-1 text-xs">
        {(["", "abbr", "term", "aramaic"] as const).map((k) => (
          <button key={k || "all"} type="button" aria-pressed={kind === k} onClick={() => (setKind(k), setStreak(0), setPicked(null))} className={`press rounded-full border-2 px-3 py-1 ${kind === k ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
            {k ? GLOSS_KIND_LABELS[k] : "הכול"}
          </button>
        ))}
      </div>
      <p className="mt-4 text-center font-serif text-4xl font-bold" data-quiz-term>
        {q.entry.term}
      </p>
      <p className="text-center text-xs text-muted">{GLOSS_KIND_LABELS[q.entry.kind]} — מה הפירוש?</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const state = picked === null ? "" : i === q.answer ? "border-pos-c bg-pos-c/10" : i === picked ? "border-pos-b bg-pos-b/10" : "opacity-70";
          return (
            <li key={i}>
              <button
                type="button"
                disabled={picked !== null}
                onClick={() => {
                  setPicked(i);
                  if (i === q.answer) {
                    const s = streak + 1;
                    setStreak(s);
                    if (s > best) bestStore.set(s);
                  } else setStreak(0);
                }}
                className={`press h-full w-full rounded-2xl border-2 border-line p-3 text-start text-sm hover:border-accent ${state}`}
              >
                {o}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <p className="mt-3 text-center" role="status">
          {picked === q.answer ? "✓ נכון!" : `✗ לא — ${q.entry.term}: ${q.entry.meaning}`}{" "}
          <button type="button" onClick={next} className="press ms-2 rounded-full bg-accent px-4 py-1 text-sm font-bold text-bg" autoFocus>
            הבא ←
          </button>
        </p>
      )}
    </section>
  );
}
