"use client";

import { sure } from "@/lib/sure";
import { useRef, useState } from "react";
import { offlineMetaStore, offlineSupported, saveManyOffline } from "@/lib/offline";
import { studyHref } from "@/lib/refs";
import { useClientValue } from "@/lib/local-store";
import { toast } from "@/lib/toast";
import BookCover from "@/components/ui/BookCover";
import { findBook } from "@/lib/catalog";

/** הורדת ספר שלם / מסכת שלמה לקריאה בלי רשת — פרק אחרי פרק, עם התקדמות ועצירה */
export default function OfflineBookButton({ urlRefs = [], pages, bookHe, en }: { /** הספר שכריכתו מתמלאת בזמן ההורדה */ en?: string; urlRefs?: string[]; /** דפים שאינם דפי לימוד: כתובת ושם */ pages?: [string, string][]; bookHe: string }) {
  const paths = pages ? pages.map((p) => p[0]) : urlRefs.map(studyHref);
  const supported = useClientValue(offlineSupported, false);
  const [prog, setProg] = useState<{ done: number; total: number; failed: number } | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [full, setFull] = useState(false);
  if (!supported || !paths.length) return null;
  const b = en ? findBook(en) : undefined, cover = <BookCover en={en ?? "SIDDUR"} he={b?.he ?? "סידור עדות המזרח"} corpus={b?.corpus ?? "MACHSHAVA"} group={b?.group ?? "תפילה וברכות"} />;
  const p = prog ? prog.done / prog.total : full ? 1 : 0;
  const art = <span className={`dlc-c ${p === 1 ? "dlc-full" : ""}`} style={{ ["--p" as string]: `${Math.round(p * 100)}%` }} aria-hidden><span>{cover}</span><span>{cover}</span></span>;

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
    setFull(!stopped && !r.failed.length);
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
    <span className="dlc" data-book-download-progress>
      {art}
      <span className="grid gap-1"><b role="status" className="text-lg">{prog.done} מתוך {prog.total}</b>
      {prog.failed > 0 && <span className="text-xs text-[var(--c-bavli)]">({prog.failed} נכשלו)</span>}
      <button type="button" onClick={() => abort.current?.abort()} className="min-h-11 text-start underline" data-book-download-stop>
        עצירה
      </button></span>
    </span>
  ) : full ? (
    <span className="dlc" role="status" data-book-download-done>{art}<b className="text-lg">{bookHe} שמור במכשיר</b></span>
  ) : (
    <button type="button" onClick={start} className="press rounded-lg border border-line px-4 py-1.5 text-sm hover:border-accent" data-book-download>
      הורדת {bookHe} כולו לקריאה בלי רשת
    </button>
  );
}
