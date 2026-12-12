"use client";

// סימניות לקטעים — נשמר בדפדפן בלבד.

import { createLocalStore } from "./local-store";

export interface Bookmark {
  /** "Genesis.1.3" */
  key: string;
  urlRef: string;
  segment: number;
  heRef: string;
  label: string;
  excerpt: string;
  at: number;
  /** הערה אישית קצרה לסימנייה */
  note?: string;
  /** שם תיקייה (ריק/חסר = בלי תיקייה) */
  folder?: string;
}

export const bookmarksStore = createLocalStore<Bookmark[]>("sefer:bookmarks", [], (raw) => (Array.isArray(raw) ? (raw as Bookmark[]).filter((b) => typeof b?.key === "string") : []));

export const bookmarkKey = (urlRef: string, segment: number) => `${urlRef}.${segment}`;

/** הוספה או הסרה; מחזיר true אם נוסף */
export function toggleBookmark(b: Omit<Bookmark, "key" | "at">): boolean {
  const key = bookmarkKey(b.urlRef, b.segment);
  let added = false;
  bookmarksStore.set((all) => {
    if (all.some((x) => x.key === key)) return all.filter((x) => x.key !== key);
    added = true;
    return [{ ...b, key, at: Date.now() }, ...all].slice(0, 500);
  });
  return added;
}

/** הערה לסימנייה (ריק = מחיקה) */
export function setBookmarkNote(key: string, note: string): void {
  const v = note.trim().slice(0, 300);
  bookmarksStore.set((all) => all.map((b) => (b.key === key ? { ...b, note: v || undefined } : b)));
}

/** תיקייה לסימנייה (ריק = הוצאה מתיקייה) */
export function setBookmarkFolder(key: string, folder: string): void {
  const v = folder.trim().slice(0, 40);
  bookmarksStore.set((all) => all.map((b) => (b.key === key ? { ...b, folder: v || undefined } : b)));
}

/** שמות התיקיות הקיימות, עם ספירה (לפי סדר א״ב) */
export function bookmarkFolders(list: Bookmark[]): { name: string; count: number }[] {
  const m = new Map<string, number>();
  for (const b of list) if (b.folder) m.set(b.folder, (m.get(b.folder) ?? 0) + 1);
  return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, "he"));
}

/** סינון לפי תיקייה: "" = הכול, "__none" = בלי תיקייה */
export function inFolder(list: Bookmark[], folder: string): Bookmark[] {
  if (!folder) return list;
  if (folder === "__none") return list.filter((b) => !b.folder);
  return list.filter((b) => b.folder === folder);
}

export function bookmarksToMarkdown(list: Bookmark[], origin: string): string {
  const lines = ["# הסימניות שלי — ספר הקודש", ""];
  for (const b of list) lines.push(`- **${b.heRef}, ${b.label}** — ${b.excerpt}${b.folder ? ` [${b.folder}]` : ""}${b.note ? `\n  📝 ${b.note}` : ""}`, `  ${origin}/study/${encodeURIComponent(b.urlRef)}.${b.segment}`);
  return lines.join("\n");
}
