"use client";

// הצעות מחלוקת שנשלחו בלי רשת: נשמרות בדפדפן ונשלחות כשהחיבור חוזר.

import { createLocalStore } from "./local-store";

export interface QueuedSuggestion {
  id: string;
  topic: string;
  at: number;
  body: string;
}
export const suggestionQueue = createLocalStore<QueuedSuggestion[]>("sefer:suggestion-queue", [], (raw) => (Array.isArray(raw) ? (raw as QueuedSuggestion[]) : []));

export function queueSuggestion(topic: string, body: string): void {
  suggestionQueue.set((q) => [...q, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, topic, at: Date.now(), body }].slice(-20));
}

let busy = false;
/** שליחת התור. הצעה שהשרת דחה (4xx) יוצאת מהתור ומוחזרת ב-rejected; תקלת רשת או עומס משאירים אותה */
export async function flushSuggestions(onSent: (q: QueuedSuggestion, id: string) => void): Promise<{ sent: number; rejected: { topic: string; error: string }[] }> {
  const out = { sent: 0, rejected: [] as { topic: string; error: string }[] };
  if (busy) return out;
  busy = true;
  try {
    for (const q of suggestionQueue.get()) {
      let r: Response;
      try {
        r = await fetch("/api/suggestions", { method: "POST", body: q.body });
      } catch {
        break;
      }
      if (r.status === 429 || r.status >= 500) break;
      const j = (await r.json().catch(() => ({}))) as { id?: string; error?: string };
      suggestionQueue.set((l) => l.filter((x) => x.id !== q.id));
      if (r.ok && j.id) {
        onSent(q, j.id);
        out.sent++;
      } else out.rejected.push({ topic: q.topic, error: j.error ?? `שגיאה ${r.status}` });
    }
  } finally {
    busy = false;
  }
  return out;
}
