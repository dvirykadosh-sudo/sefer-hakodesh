"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createLocalStore } from "@/lib/local-store";
import { quizQuestion, type QuizQuestion } from "@/lib/dispute-extras";
import type { DisputeDTO } from "@/lib/disputes";

const scoreStore = createLocalStore<{ right: number; total: number; best: number }>("sefer:quiz", { right: 0, total: 0, best: 0 });

export default function QuizClient({ disputes, books = {} }: { disputes: DisputeDTO[]; books?: Record<string, ReactNode> }) {
  const [q, setQ] = useState<QuizQuestion | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const score = scoreStore.use();

  // השאלה נבחרת רק בדפדפן (אקראי) — אחרת הרינדור בשרת ובדפדפן לא יתאים
  const next = useCallback(() => {
    setPicked(null);
    setQ((prev) => {
      for (let i = 0; i < 6; i++) {
        const n = quizQuestion(disputes);
        if (n && (!prev || n.disputeId !== prev.disputeId || n.answer !== prev.answer)) return n;
      }
      return quizQuestion(disputes);
    });
  }, [disputes]);
  useEffect(() => next(), [next]);

  const choose = (slug: string) => {
    if (!q || picked) return;
    setPicked(slug);
    const ok = slug === q.answer;
    const s = ok ? streak + 1 : 0;
    setStreak(s);
    scoreStore.set((x) => ({ right: x.right + (ok ? 1 : 0), total: x.total + 1, best: Math.max(x.best, s) }));
  };

  if (!q) return <div className="shimmer mt-6 h-64 rounded-3xl" aria-label="טוען שאלה" />;
  const ok = picked === q.answer;
  return (
    <div className="mt-6 space-y-4">
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-9" aria-labelledby="quiz-q" data-quiz data-board>
        <p className="text-sm text-muted">
          {q.heRef} · {q.topic}
        </p>
        <p className="mt-1 text-sm text-muted">{q.question}</p>
        <h2 id="quiz-q" className="mt-3 text-balance font-serif text-3xl font-bold leading-snug sm:text-4xl">
          ״{q.summary}״
        </h2>
        <p className="mt-1 text-sm text-muted">({q.positionLabel}) — מי אמר?</p>
        <div className="gc" role="group" aria-label="אפשרויות">
          {q.options.map((o) => {
            const state = !picked ? "" : o.slug === q.answer ? "border-[var(--pos-c)] bg-[color-mix(in_oklab,var(--pos-c)_15%,var(--surface))] font-bold" : o.slug === picked ? "border-[var(--pos-b)] line-through" : "opacity-70";
            return (
              <button key={o.slug} type="button" onClick={() => choose(o.slug)} disabled={!!picked} aria-pressed={picked === o.slug} className={`press gc-c border border-line text-lg transition hover:border-accent disabled:cursor-default ${state}`}>
                <span className="gc-b">{books[o.slug]}</span><span>{o.nameHe}</span>
              </button>
            );
          })}
        </div>
        <div aria-live="polite" className="mt-4 min-h-[2.5rem]">
          {picked && (
            <p className="text-lg">
              {ok ? "נכון!" : `לא — זו שיטת ${q.answerHe}.`}{" "}
              <Link href={`/disputes/${encodeURIComponent(q.disputeId)}`} className="text-base font-semibold text-accent underline">
                לכל המחלוקת ←
              </Link>
            </p>
          )}
        </div>
        <button type="button" onClick={next} className="press mt-2 rounded-lg bg-accent px-6 py-2 font-bold text-bg shadow">
          {picked ? "לשאלה הבאה" : "דילוג"}
        </button>
      </section>
      <p className="text-center text-sm text-muted" data-quiz-score>
        רצף: {streak} · נכונות: {score.right} מתוך {score.total}
        {score.total ? ` (${Math.round((score.right / score.total) * 100)}%)` : ""} · שיא רצף: {score.best}{" "}
        {score.total > 0 && (
          <button type="button" onClick={() => scoreStore.set({ right: 0, total: 0, best: 0 })} className="underline hover:text-ink">
            איפוס
          </button>
        )}
      </p>
    </div>
  );
}
