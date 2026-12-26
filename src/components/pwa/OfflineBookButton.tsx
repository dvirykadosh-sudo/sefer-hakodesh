"use client";

import { sure } from "@/lib/sure";
import { useRef, useState } from "react";
import { offlineMetaStore, offlineSupported, saveManyOffline } from "@/lib/offline";
import { studyHref } from "@/lib/refs";
import { useClientValue } from "@/lib/local-store";
import { toast } from "@/lib/toast";

/** הורדת ספר שלם / מסכת שלמה לקריאה בלי רשת — פרק אחרי פרק, עם התקדמות ועצירה */
export default function OfflineBookButton({ urlRefs = [], pages, bookHe }: { urlRefs?: string[]; /** דפים שאינם דפי לימוד: כתובת ושם */ pages?: [string, string][]; bookHe: string }) {
  const paths = pages ? pages.map((p) => p[0]) : urlRefs.map(studyHref);
  const supported = useClientValue(offlineSupported, false);
  const [prog, setProg] = useState<{ done: number; total: number; failed: number } | null>(null);
  const abort = useRef<AbortController | null>(null);
  if (!supported || !paths.length) return null;

  const start = async () => {
    if (paths.length > 60 && !await sure(`להוריד ${paths.length} פרקים/דפים? זה ייקח כמה דקות ויתפוס מקום במכשיר.`)) return;
    // רכיב מצב הספר נטען רק בלחיצה; טוענים אותו עכשיו כדי שיהיה במטמון גם בלי רשת
    if (pages) void import("@/components/sifrei/BookMode").catch(() => undefined);
    abort.current = new AbortController();
    setProg({ done: 0, total: paths.length, failed: 0 });
    const r = await saveManyOffline(paths, (done, total, failed) => setProg({ done, total, failed }), abort.current.signal);
    if (pages) offlineMetaStore.set((m) => { const n = { ...m }; for (const [p, t] of pages) if (n[p]) n[p] = { ...n[p], title: t }; return n; });
    const stopped = abort.current.signal.aborted;
    abort.current = null;
    setProg(null);
    toast(
      stopped
        ? `ההורדה נעצרה — נשמרו ${r.saved} חדשים`
        : r.failed.length
          ? `${bookHe}: נשמרו ${r.saved + r.skipped}, ${r.failed.length} נכשלו (Sefaria עמוסה?) — לחצו שוב כדי להשלים`
          : `${bookHe} כולו זמין בלי רשת ✓`,
      r.failed.length ? "⚠️" : "⬇️",
    );
  };

  return prog ? (
    <span className="inline-flex items-center gap-2 rounded-lg border border-accent px-3 py-1 text-sm" role="status" data-book-download-progress>
      <span className="h-2 w-28 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full bg-accent transition-all" style={{ width: `${(prog.done / prog.total) * 100}%` }} />
      </span>
      {prog.done}/{prog.total}
      {prog.failed > 0 && <span className="text-xs text-[var(--c-bavli)]">({prog.failed} נכשלו)</span>}
      <button type="button" onClick={() => abort.current?.abort()} className="text-xs underline" data-book-download-stop>
        עצירה
      </button>
    </span>
  ) : (
    <button type="button" onClick={start} className="press rounded-lg border border-line px-4 py-1.5 text-sm hover:border-accent" data-book-download>
      הורדת {bookHe} כולו לקריאה בלי רשת
    </button>
  );
}
