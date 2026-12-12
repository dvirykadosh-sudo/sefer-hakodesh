"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { reminderDue, reminderStore, reminderText, showReminder } from "@/lib/reminders";
import { learningStreak } from "@/lib/progress";
import { dueStars, starredStore } from "@/lib/study-extras";

/** רץ בכל דף: פעם בדקה בודק אם הגיע זמן התזכורת היומית */
export default function ReminderWatcher() {
  const [toast, setToast] = useState(false);
  const r = reminderStore.use();
  useEffect(() => {
    const check = async () => {
      const s = reminderStore.get();
      if (!reminderDue(s, learningStreak().learnedToday)) return;
      const shown = await showReminder(reminderText(s), "/me");
      if (!shown || document.visibilityState === "visible") setToast(true);
    };
    void check();
    // תג על אייקון האפליקציה המותקנת: כמה קטעים לחזרה היום + האם עוד לא למדתם היום
    const badge = () => {
      const nav = navigator as Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
      if (!nav.setAppBadge) return;
      const n = dueStars(starredStore.get()).length + (learningStreak().learnedToday ? 0 : 1);
      void (n ? nav.setAppBadge(n) : nav.clearAppBadge?.())?.catch(() => {});
    };
    badge();
    const b = setInterval(badge, 5 * 60_000);
    const id = setInterval(check, 60_000);
    return () => (clearInterval(id), clearInterval(b));
  }, []);
  if (!toast) return null;
  return (
    <div role="status" className="no-print animate-pop fixed bottom-4 start-4 z-50 max-w-xs rounded-3xl border-2 border-gold bg-surface p-4 shadow-2xl">
      <p className="font-serif text-lg font-bold">📖 זמן ללמוד!</p>
      <p className="mt-1 text-sm text-muted">{reminderText(r)}</p>
      <div className="mt-3 flex gap-2">
        <Link href="/me" onClick={() => setToast(false)} className="press rounded-full bg-accent px-3 py-1 text-xs font-semibold text-bg">
          ללימוד היומי
        </Link>
        <button onClick={() => setToast(false)} className="text-xs text-muted">
          אחר כך
        </button>
      </div>
    </div>
  );
}
