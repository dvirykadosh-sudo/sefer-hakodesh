"use client";

import { useEffect } from "react";
import { createLocalStore } from "@/lib/local-store";
import { disputeOfWeek, weekKey } from "@/lib/dispute-extras";
import type { DisputeDTO } from "@/lib/disputes";
import { toast } from "@/lib/toast";

/** תזכורת "מחלוקת השבוע": פעם בשבוע, בכניסה לאתר, אם המשתמש הפעיל */
export const weeklyReminderStore = createLocalStore<{ on: boolean; lastWeek: string }>("sefer:dispute-week", { on: false, lastWeek: "" }, (raw) => {
  const r = raw as { on?: unknown; lastWeek?: unknown } | null;
  return { on: r?.on === true, lastWeek: typeof r?.lastWeek === "string" ? r.lastWeek : "" };
});

export default function WeeklyDisputeNudge() {
  const s = weeklyReminderStore.use();
  useEffect(() => {
    const wk = weekKey();
    if (!s.on || s.lastWeek === wk) return;
    let alive = true;
    // מסמנים מיד כדי שהתזכורת לא תחזור בכל דף; הרשימה נטענת מה-API הציבורי
    weeklyReminderStore.set({ on: true, lastWeek: wk });
    fetch("/api/disputes")
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { disputes?: DisputeDTO[] } | DisputeDTO[] | null) => {
        const list = Array.isArray(j) ? j : (j?.disputes ?? []);
        const d = alive ? disputeOfWeek(list) : null;
        if (d) toast(`📅 מחלוקת השבוע: ${d.topic} — ${d.heRef}`, "⚖️");
      })
      .catch(() => weeklyReminderStore.set({ on: true, lastWeek: "" })); // נסיון חוזר בכניסה הבאה
    return () => {
      alive = false;
    };
  }, [s.on, s.lastWeek]);
  return null;
}
