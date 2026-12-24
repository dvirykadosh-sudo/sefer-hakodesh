"use client";

import { useEffect } from "react";
import { flushSuggestions, suggestionQueue } from "@/lib/suggestion-queue";
import { mySuggestionsStore } from "@/lib/study-extras";
import { toast } from "@/lib/toast";

/** שולח את ההצעות שנשמרו בלי רשת, בכניסה לאתר וכשהחיבור חוזר */
export default function SuggestionFlusher() {
  useEffect(() => {
    const go = async () => {
      if (!navigator.onLine || !suggestionQueue.get().length) return;
      const r = await flushSuggestions((q, id) => mySuggestionsStore.set((l) => [{ id, topic: q.topic, at: Date.now(), seen: "PENDING" as const }, ...l].slice(0, 50)));
      if (r.sent) toast(r.sent === 1 ? "ההצעה ששמרתם בלי רשת נשלחה" : `${r.sent} הצעות ששמרתם בלי רשת נשלחו`, "📮");
      for (const x of r.rejected) toast(`ההצעה ״${x.topic}״ לא התקבלה: ${x.error}`, "⚠️");
    };
    void go();
    window.addEventListener("online", go);
    return () => window.removeEventListener("online", go);
  }, []);
  return null;
}
