"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { toast } from "@/lib/toast";

export interface SearchAlert {
  /** מחרוזת השאילתה (q=…&corpus=…) */
  qs: string;
  label: string;
  total: number;
  checkedAt: number;
  /** תוצאות חדשות שנמצאו בבדיקה האחרונה */
  fresh: number;
}
export const searchAlertsStore = createLocalStore<SearchAlert[]>("sefer:search-alerts", [], (raw) => (Array.isArray(raw) ? (raw as SearchAlert[]).slice(0, 20) : []));

/** כפתור "התראה": שומר את החיפוש עם מספר התוצאות הנוכחי */
export function SaveSearchAlert({ qs, label, total }: { qs: string; label: string; total: number }) {
  const alerts = searchAlertsStore.use();
  const on = alerts.some((a) => a.qs === qs);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        searchAlertsStore.set((l) => (on ? l.filter((a) => a.qs !== qs) : [{ qs, label, total, checkedAt: Date.now(), fresh: 0 }, ...l].slice(0, 20)));
        toast(on ? "ההתראה הוסרה" : "נודיע כשיופיעו תוצאות חדשות לחיפוש הזה (נבדק פעם ביום כשאתם באתר)", "🔔");
      }}
      className={`ms-2 rounded-lg border px-2 py-0.5 text-xs ${on ? "border-accent bg-accent-soft font-semibold text-ink" : "border-line hover:border-accent"}`}
      data-search-alert
    >
      {on ? "התראה פעילה" : "התראה על תוצאות חדשות"}
    </button>
  );
}

/** בדיקה יומית של החיפושים השמורים (ברקע, אחד אחרי השני) */
export async function checkSearchAlerts(now = Date.now()): Promise<number> {
  const due = searchAlertsStore.get().filter((a) => now - a.checkedAt > 86_400_000);
  let found = 0;
  for (const a of due) {
    try {
      const r = await fetch(`/api/search?${a.qs}`);
      if (!r.ok) continue;
      const j = (await r.json()) as { total?: number };
      const total = j.total ?? a.total;
      const fresh = Math.max(0, total - a.total);
      found += fresh;
      searchAlertsStore.set((l) => l.map((x) => (x.qs === a.qs ? { ...x, checkedAt: now, total: Math.max(total, x.total), fresh: x.fresh + fresh } : x)));
    } catch {
      /* ננסה בפעם הבאה */
    }
  }
  return found;
}

/** רשימת ההתראות (בעמוד החיפוש כשאין שאילתה) + הבדיקה היומית */
export function SearchAlertsList() {
  const alerts = searchAlertsStore.use();
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    if (!searchAlertsStore.get().length) return;
    setChecking(true);
    checkSearchAlerts()
      .then((n) => n > 0 && toast(n === 1 ? "נמצאה תוצאה חדשה אחת בחיפושים השמורים" : `נמצאו ${n} תוצאות חדשות בחיפושים השמורים`, "🔔"))
      .finally(() => setChecking(false));
  }, []);
  if (!alerts.length) return null;
  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-4" data-search-alerts>
      <h2 className="mb-2 font-bold">חיפושים שמורים {checking && <span className="text-xs font-normal text-muted">· בודקים…</span>}</h2>
      <ul className="space-y-1 text-sm">
        {alerts.map((a) => (
          <li key={a.qs} className="flex items-center gap-2">
            <Link
              href={`/search?${a.qs}`}
              onClick={() => searchAlertsStore.set((l) => l.map((x) => (x.qs === a.qs ? { ...x, fresh: 0 } : x)))}
              className="font-semibold hover:text-accent"
            >
              {a.label}
            </Link>
            <span className="text-xs text-muted">{a.total.toLocaleString("he-IL")} תוצאות</span>
            {a.fresh > 0 && <span className="rounded-lg bg-accent px-2 text-xs font-bold text-bg">+{a.fresh} חדשות</span>}
            <button type="button" onClick={() => searchAlertsStore.set((l) => l.filter((x) => x.qs !== a.qs))} className="ms-auto text-xs text-muted" aria-label={`הסרת ההתראה ${a.label}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
