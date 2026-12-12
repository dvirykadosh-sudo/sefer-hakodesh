"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { learningStreak, loadHistory, loadLastPlace, timeAgoHe, type LastPlace } from "@/lib/progress";
import { studyHref } from "@/lib/refs";

const DAY_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];

export default function ContinueCard() {
  const [last, setLast] = useState<LastPlace | null>(null);
  const [history, setHistory] = useState<LastPlace[]>([]);
  const [streak, setStreak] = useState<ReturnType<typeof learningStreak> | null>(null);

  useEffect(() => {
    setLast(loadLastPlace());
    setHistory(loadHistory());
    setStreak(learningStreak());
  }, []);

  if (!streak) return <div className="shimmer h-full min-h-48 rounded-3xl" />;

  const today = new Date().getDay();
  const weekLabels = Array.from({ length: 7 }, (_, i) => DAY_LETTERS[(today - 6 + i + 7) % 7]);

  const streakBox = (
    <div className="mt-4 rounded-2xl bg-surface-2/70 p-3">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <span className={streak.streak > 0 ? "animate-flame text-xl" : "text-xl grayscale"}>🔥</span>
          {streak.streak > 0 ? `רצף של ${streak.streak} ${streak.streak === 1 ? "יום" : "ימים"}` : "התחילו רצף לימוד"}
        </p>
        <span className="text-xs text-muted">{streak.learnedToday ? "למדת היום ✓" : "עוד לא למדת היום"}</span>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {streak.week.map((on, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span
              className={`animate-pop flex h-7 w-7 items-center justify-center rounded-full text-xs transition ${on ? "bg-gradient-to-br from-bavli to-yerushalmi text-white shadow" : "border border-dashed border-line text-muted"}`}
              style={{ ["--i" as string]: i }}
            >
              {on ? "★" : ""}
            </span>
            <span className="text-[10px] text-muted">{weekLabels[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );

  if (!last) {
    return (
      <div className="lift flex h-full flex-col justify-between rounded-3xl border-2 border-dashed border-line bg-surface p-6">
        <div>
          <p className="text-sm font-medium text-muted">המשך מאיפה שעצרת</p>
          <p className="mt-2 font-serif text-xl font-bold">עוד לא התחלת ללמוד כאן 🌱</p>
          <p className="mt-1 text-sm text-muted">המקום האחרון שתלמדו בו יישמר אוטומטית במכשיר הזה.</p>
          {streakBox}
        </div>
        <Link href={studyHref("Genesis.1")} className="press group mt-4 self-start rounded-xl bg-accent-soft px-4 py-2 text-sm font-semibold text-accent">
          התחילו בבראשית <span className="inline-block transition-transform group-hover:-translate-x-1">←</span>
        </Link>
      </div>
    );
  }

  const href = studyHref(last.segment ? `${last.urlRef}.${last.segment}` : last.urlRef);
  return (
    <div className="lift flex h-full flex-col justify-between rounded-3xl border border-line bg-surface p-6 shadow-sm">
      <div>
        <p className="text-sm font-medium text-muted">המשך מאיפה שעצרת 🔖</p>
        <Link href={href} className="mt-2 block font-serif text-2xl font-bold transition hover:text-accent">
          {last.heRef}
        </Link>
        <p className="mt-1 text-sm text-muted">
          {last.segment ? `קטע ${last.segment} · ` : ""}
          {timeAgoHe(last.ts)}
        </p>
        {last.excerpt && (
          <p className="text-source mt-2 line-clamp-2 border-s-2 border-gold/60 ps-2 text-sm text-ink/80" data-continue-preview>
            {last.excerpt}…
          </p>
        )}
        {streakBox}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link href={href} className="press group rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-bg shadow-sm">
          המשך ללמוד <span className="inline-block transition-transform group-hover:-translate-x-1">←</span>
        </Link>
        {history.slice(1, 4).map((h) => (
          <Link key={h.urlRef} href={studyHref(h.urlRef)} className="press rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:border-accent hover:text-ink">
            {h.heRef}
          </Link>
        ))}
      </div>
    </div>
  );
}
