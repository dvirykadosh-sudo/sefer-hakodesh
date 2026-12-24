"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { learningStreak, loadHistory, loadLastPlace, timeAgoHe, type LastPlace } from "@/lib/progress";
import MiniCover from "@/components/ui/MiniCover";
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

  if (!streak) return <div className="shimmer min-h-40 rounded-xl" />;

  const today = new Date().getDay();
  const weekLabels = Array.from({ length: 7 }, (_, i) => DAY_LETTERS[(today - 6 + i + 7) % 7]);

  const streakBox = (
    <div className="mt-5">
      <p className="text-sm text-muted">
        {streak.streak > 0 ? `רצף של ${streak.streak} ${streak.streak === 1 ? "יום" : "ימים"}` : "שבוע הלימוד שלכם"}
        {streak.learnedToday ? " · למדתם היום" : ""}
      </p>
      <ol className="mt-2 flex gap-1.5" aria-label="ימי הלימוד בשבוע האחרון">
        {streak.week.map((on, i) => (
          <li
            key={i}
            className={`flex h-8 w-8 items-center justify-center rounded-md text-sm ${on ? "bg-accent font-semibold text-bg" : "border border-line text-muted"}`}
          >
            {weekLabels[i]}
            <span className="sr-only">{on ? "׳ — למדתם" : "׳ — לא נרשם לימוד"}</span>
          </li>
        ))}
      </ol>
    </div>
  );

  if (!last) {
    return (
      <div>
        <Link href={studyHref("Genesis.1")} className="group flex gap-4">
          <MiniCover urlRef="Genesis.1" />
          <span className="min-w-0">
          <span className="block text-sm text-muted">המשך מאיפה שעצרת</span>
          <span className="mt-2 block font-serif text-2xl font-bold group-hover:text-accent">להתחיל בבראשית א׳</span>
          <span className="mt-2 block leading-relaxed text-muted">המקום האחרון שתלמדו יישמר כאן, במכשיר הזה בלבד.</span>
          </span>
        </Link>
        {streakBox}
      </div>
    );
  }

  const href = studyHref(last.segment ? `${last.urlRef}.${last.segment}` : last.urlRef);
  return (
    <div>
      <Link href={href} className="group flex gap-4">
        <MiniCover urlRef={last.urlRef} />
        <span className="min-w-0">
        <span className="block text-sm text-muted">
          המשך מאיפה שעצרת · {timeAgoHe(last.ts)}
        </span>
        <span className="mt-2 block font-serif text-2xl font-bold group-hover:text-accent">
          {last.heRef}
          {last.segment ? <span className="text-lg font-normal text-muted"> · קטע {last.segment}</span> : null}
        </span>
        {last.excerpt && (
          <span className="text-source mt-2 line-clamp-2 text-muted" data-continue-preview>
            {last.excerpt}…
          </span>
        )}
        </span>
      </Link>
      {streakBox}
      {history.length > 1 && (
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {history.slice(1, 4).map((h) => (
            <Link key={h.urlRef} href={studyHref(h.urlRef)} className="text-accent underline-offset-4 hover:underline">
              {h.heRef}
            </Link>
          ))}
        </p>
      )}
    </div>
  );
}
