"use client";

import { useRef, useState } from "react";
import { offlineSupported, saveManyOffline } from "@/lib/offline";
import { studyHref } from "@/lib/refs";
import { useClientValue } from "@/lib/local-store";
import { toast } from "@/lib/toast";

/** הורדת ספר שלם / מסכת שלמה לקריאה בלי רשת — פרק אחרי פרק, עם התקדמות ועצירה */
export default function OfflineBookButton({ urlRefs, bookHe }: { urlRefs: string[]; bookHe: string }) {
  const supported = useClientValue(offlineSupported, false);
  const [prog, setProg] = useState<{ done: number; total: number; failed: number } | null>(null);
  const abort = useRef<AbortController | null>(null);
  if (!supported || !urlRefs.length) return null;

  const start = async () => {
    if (urlRefs.length > 60 && !window.confirm(`להוריד ${urlRefs.length} פרקים/דפים? זה ייקח כמה דקות ויתפוס מקום במכשיר.`)) return;
    abort.current = new AbortController();
    setProg({ done: 0, total: urlRefs.length, failed: 0 });
    const r = await saveManyOffline(urlRefs.map(studyHref), (done, total, failed) => setProg({ done, total, failed }), abort.current.signal);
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
    <span className="inline-flex items-center gap-2 rounded-full border-2 border-accent px-3 py-1 text-sm" role="status" data-book-download-progress>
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
    <button type="button" onClick={start} className="press rounded-full border-2 border-line px-4 py-1.5 text-sm hover:border-accent" data-book-download>
      ⬇️ הורדת {bookHe} כולו לקריאה בלי רשת
    </button>
  );
}
