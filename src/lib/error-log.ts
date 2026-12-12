"use client";

// יומן שגיאות מקומי בדפדפן (לא נשלח לשום מקום): 20 השגיאות האחרונות — מוצג בדף ההגדרות, להעתקה כשמדווחים על תקלה.

import { createLocalStore } from "./local-store";

export interface ClientError {
  at: number;
  message: string;
  path: string;
}

export const errorLogStore = createLocalStore<ClientError[]>("sefer:client-errors", [], (raw) =>
  Array.isArray(raw) ? (raw as ClientError[]).filter((e) => typeof e?.message === "string").slice(0, 20) : [],
);

/** רעש ידוע שאינו תקלה באתר (תוספים, ResizeObserver, ביטול טעינה) */
export function isNoise(message: string): boolean {
  return /ResizeObserver loop|Script error\.?$|extension:\/\/|AbortError|The user aborted|Load failed$|NEXT_REDIRECT|NEXT_NOT_FOUND/i.test(message);
}

export function recordError(message: string, path: string): void {
  const m = message.slice(0, 300).trim();
  if (!m || isNoise(m)) return;
  errorLogStore.set((l) => {
    // אותה שגיאה באותו דף בדקה האחרונה — לא כפילות
    if (l[0] && l[0].message === m && l[0].path === path && Date.now() - l[0].at < 60_000) return l;
    return [{ at: Date.now(), message: m, path }, ...l].slice(0, 20);
  });
}

export function errorLogText(list: ClientError[]): string {
  return list.map((e) => `${new Date(e.at).toISOString()} ${e.path} — ${e.message}`).join("\n");
}
