"use client";

import { foldAway } from "@/lib/fold";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bookmarkFolders, bookmarksStore, bookmarksToMarkdown, inFolder, setBookmarkFolder, setBookmarkNote } from "@/lib/bookmarks";
import {
  clearHistory,
  loadHistory,
  timeAgoHe,
  type LastPlace,
} from "@/lib/progress";
import MiniCover from "@/components/ui/MiniCover";
import type { Bookmark } from "@/lib/bookmarks";
import { downloadText } from "@/lib/browser-tools";
import { studyHref } from "@/lib/refs";

type BmSort = "new" | "old" | "book";
const SORTS: Record<BmSort, string> = {
  new: "חדשות קודם",
  old: "ישנות קודם",
  book: "לפי ספר",
};
function sortBookmarks(list: Bookmark[], by: BmSort): Bookmark[] {
  const out = [...list];
  if (by === "new") out.sort((a, b) => b.at - a.at);
  else if (by === "old") out.sort((a, b) => a.at - b.at);
  else
    out.sort(
      (a, b) =>
        a.heRef.localeCompare(b.heRef, "he", { numeric: true }) ||
        a.segment - b.segment,
    );
  return out;
}

const box =
  "animate-fade-up rounded-3xl border border-line bg-surface p-5 shadow-sm";

/** סימניות (עם מחיקה וייצוא) והיסטוריית הלימוד האחרונה */
export default function BookmarksHistory() {
  const bookmarks = bookmarksStore.use();
  const [history, setHistory] = useState<LastPlace[]>([]);
  const [sort, setSort] = useState<BmSort>("new");
  const [folder, setFolder] = useState("");
  const folders = bookmarkFolders(bookmarks);
  const shown = sortBookmarks(inFolder(bookmarks, folder), sort);
  useEffect(() => setHistory(loadHistory()), []);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section id="bookmarks" className={`${box} scroll-mt-24`} aria-labelledby="bm-title">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="bm-title" className="font-serif text-xl font-bold">
            סימניות{" "}
            <span className="text-sm font-normal text-muted">
              ({bookmarks.length})
            </span>
          </h2>
          {bookmarks.length > 0 && (
            <span className="flex items-center gap-2">
              <label className="sr-only" htmlFor="bm-sort">
                מיון הסימניות
              </label>
              <select
                id="bm-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as BmSort)}
                className="rounded-lg border border-line bg-bg px-2 py-0.5 text-xs"
              >
                {(Object.keys(SORTS) as BmSort[]).map((k) => (
                  <option key={k} value={k}>
                    {SORTS[k]}
                  </option>
                ))}
              </select>
              <button
                onClick={() =>
                  downloadText(
                    bookmarksToMarkdown(bookmarks, location.origin),
                    "my-bookmarks.md",
                  )
                }
                className="text-sm font-semibold text-accent hover:underline"
              >
                ייצוא 
              </button>
            </span>
          )}
        </div>
        {folders.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5 text-xs" role="group" aria-label="תיקיות סימניות" data-bookmark-folders>
            {[{ id: "", label: "הכול" }, ...folders.map((f) => ({ id: f.name, label: `${f.name} (${f.count})` })), { id: "__none", label: "בלי תיקייה" }].map((f) => (
              <button key={f.id} type="button" onClick={() => setFolder(f.id)} aria-pressed={folder === f.id} className={`press rounded-lg border px-2.5 py-0.5 ${folder === f.id ? "border-accent bg-accent-soft font-semibold" : "border-line"}`}>
                {f.label}
              </button>
            ))}
          </div>
        )}
        {bookmarks.length === 0 ? (
          <p className="text-sm text-muted">
            במסך הלימוד לחצו על ליד שם הפרק (או על המקש b) כדי לסמן קטע.
          </p>
        ) : (
          <ul className="scrollbar-thin max-h-80 space-y-2 overflow-y-auto">
            {shown.map((b) => (
              <li
                key={b.key}
                className="hov flex items-start justify-between gap-3 border-b border-line py-3"
              >
                <MiniCover urlRef={b.urlRef} className="!w-12 shrink-0" />
                <Link
                  href={studyHref(`${b.urlRef}.${b.segment}`)}
                  className="min-w-0 flex-1 hover:text-gold"
                >
                  <span className="text-sm font-semibold">
                    {b.heRef}, {b.label}
                  </span>
                  <span className="line-clamp-2 block font-serif text-lg leading-snug">
                    {b.excerpt}
                  </span>
                  {b.note && (
                    <span className="mt-0.5 block text-xs" data-bookmark-note>
                      <Icon name="note" /> {b.note}
                    </span>
                  )}
                </Link>
                <button
                  onClick={() => {
                    const v = prompt(`הערה לסימנייה ${b.heRef}, ${b.label}:`, b.note ?? "");
                    if (v !== null) setBookmarkNote(b.key, v);
                  }}
                  aria-label={`${b.note ? "עריכת הערה" : "הוספת הערה"} לסימנייה ${b.heRef} ${b.label}`}
                  className="hov-a min-h-11 min-w-8 shrink-0 px-1 text-muted hover:text-ink"
                  data-bookmark-note-edit
                >
                  <Icon name="note" />
                </button>
                <button
                  onClick={() => {
                    const v = prompt(`תיקייה לסימנייה ${b.heRef}, ${b.label} (ריק = בלי תיקייה):`, b.folder ?? "");
                    if (v !== null) setBookmarkFolder(b.key, v);
                  }}
                  aria-label={`תיקייה לסימנייה ${b.heRef} ${b.label}`}
                  className="hov-a min-h-11 min-w-8 shrink-0 px-1 text-muted hover:text-ink"
                  data-bookmark-folder-edit
                >
                  <Icon name="folder" />
                </button>
                <button
                  onClick={(e) => foldAway(e.currentTarget, () => bookmarksStore.set((all) => all.filter((x) => x.key !== b.key)), () => bookmarksStore.set((all) => (all.some((x) => x.key === b.key) ? all : [...all, b].sort((p, q) => q.at - p.at))), "הסימנייה נמחקה")}
                  aria-label={`מחיקת הסימנייה ${b.heRef} ${b.label}`}
                  className="hov-a min-h-11 min-w-8 shrink-0 px-1 text-muted hover:text-ink"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={box} aria-labelledby="hist-title">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="hist-title" className="font-serif text-xl font-bold">
            היסטוריה
          </h2>
          {history.length > 0 && (
            <button
              onClick={() => {
                clearHistory();
                setHistory([]);
              }}
              className="text-sm text-muted hover:text-ink"
            >
              ניקוי
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-muted">המקומות שתלמדו בהם יופיעו כאן.</p>
        ) : (
          <ol className="scrollbar-thin max-h-80 space-y-1 overflow-y-auto text-sm">
            {history.map((h) => (
              <li key={h.urlRef}>
                <Link
                  href={studyHref(
                    (h.segment ?? 1) > 1
                      ? `${h.urlRef}.${h.segment}`
                      : h.urlRef,
                  )}
                  className="flex justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-surface-2"
                >
                  <span className="font-semibold">{h.heRef}</span>
                  <span className="text-xs text-muted">{timeAgoHe(h.ts)}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
