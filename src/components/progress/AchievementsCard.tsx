"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useMemo } from "react";
import { achievements, bestStreak, weekSummary } from "@/lib/achievements";
import { bookmarksStore } from "@/lib/bookmarks";
import { readLaterStore } from "@/lib/library-prefs";
import { useClientValue } from "@/lib/local-store";
import { loadDays } from "@/lib/progress";
import { notesStore } from "@/lib/reader";
import { dayKey, statsStore } from "@/lib/stats";
import { studyHref } from "@/lib/refs";
import { timeAgoHe } from "@/lib/progress";

const box = "animate-fade-up rounded-3xl border border-line bg-surface p-5 shadow-sm";

export default function AchievementsCard() {
  const stats = statsStore.use();
  const bookmarks = bookmarksStore.use();
  const notes = notesStore.use();
  const later = readLaterStore.use();
  const days = useClientValue(loadDays, [] as string[]);
  const today = useClientValue(dayKey, "");
  const list = useMemo(() => achievements({ stats, days, bookmarks: bookmarks.length, notes: Object.keys(notes).length }), [stats, days, bookmarks, notes]);
  const week = useMemo(() => (today ? weekSummary(stats, today) : null), [stats, today]);
  const best = bestStreak(days);
  const done = list.filter((a) => a.done).length;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={box} aria-labelledby="wk-h">
        <h2 id="wk-h" className="font-serif text-xl font-bold">
          השבוע שלי
        </h2>
        {week && (
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              [week.segments, "קטעים"],
              [week.minutes, "דקות"],
              [`${week.days}/7`, "ימי לימוד"],
            ].map(([v, l]) => (
              <div key={String(l)} className="rounded-2xl bg-accent-soft/60 p-2">
                <p className="font-serif text-2xl font-bold">{v}</p>
                <p className="text-xs text-muted">{l}</p>
              </div>
            ))}
          </div>
        )}
        {week && (
          <p className="mt-3 text-sm" aria-live="polite">
            {week.change === null
              ? "אין עדיין נתונים מהשבוע הקודם להשוואה."
              : week.change >= 0
                ? `${week.change}% יותר קטעים מהשבוע הקודם (${week.prevSegments}).`
                : `${Math.abs(week.change)}% פחות קטעים מהשבוע הקודם (${week.prevSegments}) — מחר יום חדש.`}
          </p>
        )}
        <p className="mt-1 text-sm text-muted">שיא הרצף שלי: {best} ימים</p>
      </section>

      <section className={box} aria-labelledby="rl-h">
        <h2 id="rl-h" className="font-serif text-xl font-bold">
          לקרוא אחר כך
        </h2>
        {later.length ? (
          <ul className="mt-2 max-h-56 space-y-1 overflow-auto">
            {later.map((l) => (
              <li key={l.urlRef} className="flex items-center justify-between gap-2">
                <Link href={studyHref(l.urlRef)} className="font-serif hover:text-accent hover:underline">
                  {l.heRef}
                </Link>
                <span className="flex items-center gap-2 text-xs text-muted">
                  {timeAgoHe(l.at)}
                  <button type="button" onClick={() => readLaterStore.set((x) => x.filter((y) => y.urlRef !== l.urlRef))} aria-label={`הסרת ${l.heRef}`} className="hover:text-ink">
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">
            ריק. בדף של כל ספר (<Link href="/library" className="underline">כל הספרים</Link>) אפשר לסמן פרק ב-.
          </p>
        )}
      </section>

      <section className={`${box} lg:col-span-2`} aria-labelledby="ach-h">
        <div className="flex items-baseline justify-between">
          <h2 id="ach-h" className="font-serif text-xl font-bold">
            הישגים
          </h2>
          <span className="text-sm text-muted">
            {done} מתוך {list.length}
          </span>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {list.map((a) => (
            <li key={a.id} className={`rounded-2xl border p-3 text-center transition ${a.done ? "border-gold bg-accent-soft" : "border-line"}`}>
              <p className={`text-3xl ${a.done ? "" : "opacity-50 grayscale"}`} aria-hidden>
                <Icon name={a.icon} />
              </p>
              <p className="mt-1 text-sm font-bold">{a.title}</p>
              <p className="text-[11px] text-muted">{a.desc}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(a.progress * 100)} aria-label={`${a.title}: ${Math.round(a.progress * 100)}%`}>
                <div className="h-full bg-gold" style={{ width: `${Math.round(a.progress * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
