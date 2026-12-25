// נתונים אישיים קטנים למסך הלימוד — בדפדפן בלבד: קטעים מסומנים בכוכב (עם חזרה מרווחת), מחברת לכל פרק,
// מונה חזרות על פרקים, והתצוגה האחרונה לכל קורפוס. הפונקציות הטהורות נבדקות ב-selftest.

import { createLocalStore } from "./local-store";
import type { ViewMode } from "./reader";

export interface Starred {
  key: string;
  urlRef: string;
  segment: number;
  heRef: string;
  label: string;
  excerpt: string;
  at: number;
  /** חזרות שבוצעו (לחזרה המרווחת) */
  reviews?: number;
  lastReview?: number;
}

const isObj = (raw: unknown): raw is Record<string, unknown> => !!raw && typeof raw === "object" && !Array.isArray(raw);

export const starredStore = createLocalStore<Record<string, Starred>>("sefer:starred", {}, (raw) => (isObj(raw) ? (raw as Record<string, Starred>) : {}));
/** שורת הכלים הנוספים במסך הלימוד: פתוחה או סגורה */
export const studyToolsStore = createLocalStore<{ open: boolean }>("sefer:study-tools", { open: false }, (raw) => ({ open: isObj(raw) && (raw as { open?: unknown }).open === true }));
export const starKey = (urlRef: string, segment: number) => `${urlRef}.${segment}`;

/** מוסיף או מסיר כוכב; מחזיר true אם נוסף */
export function toggleStar(s: Omit<Starred, "key" | "at">): boolean {
  const key = starKey(s.urlRef, s.segment);
  let added = false;
  starredStore.set((all) => {
    const next = { ...all };
    if (next[key]) delete next[key];
    else {
      next[key] = { ...s, key, at: Date.now() };
      added = true;
    }
    return next;
  });
  return added;
}

/** מרווחי החזרה (בימים) — אחרי הסימון, ואחרי כל חזרה מוצלחת */
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30, 60];

/** מתי החזרה הבאה (חותמת זמן) */
export function nextReviewAt(s: Pick<Starred, "at" | "reviews" | "lastReview">): number {
  const n = s.reviews ?? 0;
  const days = REVIEW_INTERVALS[Math.min(n, REVIEW_INTERVALS.length - 1)];
  return (s.lastReview ?? s.at) + days * 86_400_000;
}

/** הקטעים שהגיע זמן לחזור עליהם, מהמאחר ביותר */
export function dueStars(all: Record<string, Starred>, now = Date.now()): Starred[] {
  return Object.values(all)
    .filter((s) => nextReviewAt(s) <= now)
    .sort((a, b) => nextReviewAt(a) - nextReviewAt(b));
}

export function markReviewed(key: string, now = Date.now()): void {
  starredStore.set((all) => (all[key] ? { ...all, [key]: { ...all[key], reviews: (all[key].reviews ?? 0) + 1, lastReview: now } } : all));
}

/** מחברת: סיכום אישי לכל פרק */
export const chapterNotesStore = createLocalStore<Record<string, { text: string; at: number }>>("sefer:chapter-notes", {}, (raw) => (isObj(raw) ? (raw as Record<string, { text: string; at: number }>) : {}));

/** כמה פעמים למדתם כל פרק (ימים שונים) */
export const visitsStore = createLocalStore<Record<string, string[]>>("sefer:visits", {}, (raw) => (isObj(raw) ? (raw as Record<string, string[]>) : {}));

/** רושם ביקור (פעם ביום לכל פרק); מחזיר את מספר הימים */
export function addVisit(all: Record<string, string[]>, urlRef: string, day: string): Record<string, string[]> {
  const days = all[urlRef] ?? [];
  if (days.includes(day)) return all;
  return { ...all, [urlRef]: [...days, day].slice(-200) };
}

/** הפרקים שחזרתם עליהם הכי הרבה */
export function mostRepeated(all: Record<string, string[]>, limit = 5): { urlRef: string; times: number }[] {
  return Object.entries(all)
    .map(([urlRef, d]) => ({ urlRef, times: d.length }))
    .filter((x) => x.times > 1)
    .sort((a, b) => b.times - a.times)
    .slice(0, limit);
}

/** התצוגה האחרונה לכל קורפוס (בבלי → צורת הדף וכו׳) */
export const viewByCorpusStore = createLocalStore<Record<string, ViewMode>>("sefer:view-by-corpus", {}, (raw) => (isObj(raw) ? (raw as Record<string, ViewMode>) : {}));

// ---------------------------------------------------------------------------
// העדפות רשימת המפרשים: נעוצים ראשונים, מוסתרים, מיון לפי אורך; הלשונית האחרונה בחלונית העומק
// ---------------------------------------------------------------------------

export interface CommentPrefs {
  pinned: string[];
  hidden: string[];
  sort: "order" | "length" | "chrono";
}
export const commentPrefsStore = createLocalStore<CommentPrefs>("sefer:comment-prefs", { pinned: [], hidden: [], sort: "order" });
export const depthTabStore = createLocalStore<"map" | "all" | "links" | "">("sefer:depth-tab", "");

/** מסדר קבוצות מפרשים לפי ההעדפות: מסיר מוסתרים, נעוצים ראשונים (בסדר הנעיצה), ואז מיון רגיל או לפי אורך (ארוך קודם) */
export function arrangeGroups<G extends { en: string; comments: { plain?: string; bodyHtml: string }[] }>(groups: G[], prefs: CommentPrefs, yearOf?: (en: string) => number | undefined): G[] {
  const len = (g: G) => g.comments.reduce((s, c) => s + (c.plain ?? c.bodyHtml).length, 0);
  const rest = groups.filter((g) => !prefs.hidden.includes(g.en));
  const pinned = prefs.pinned.map((en) => rest.find((g) => g.en === en)).filter((g): g is G => !!g);
  const others = rest.filter((g) => !prefs.pinned.includes(g.en));
  if (prefs.sort === "length") others.sort((a, b) => len(b) - len(a));
  else if (prefs.sort === "chrono" && yearOf) others.sort((a, b) => (yearOf(a.en) ?? 9999) - (yearOf(b.en) ?? 9999));
  return [...pinned, ...others];
}

/** תווית אורך לפירוש לפי מספר מילים */
export function lengthLabel(words: number): "קצר" | "בינוני" | "ארוך" {
  return words < 40 ? "קצר" : words < 150 ? "בינוני" : "ארוך";
}

/** הסרת ניקוד וטעמים (להעתקה נקייה) */
export function stripNikud(s: string): string {
  return s.replace(/[֑-ׇ]/g, (c) => (c === "־" ? "-" : c === "׃" || c === "׀" ? c : ""));
}

/** מתי גיביתם לאחרונה (לתזכורת גיבוי שבועית) */
export const lastBackupStore = createLocalStore<number>("sefer:last-backup", 0, (raw) => (typeof raw === "number" ? raw : 0));
/** הגיע זמן להזכיר גיבוי: יש נתונים, ועברו 7 ימים מהגיבוי האחרון (או מעולם לא גיביתם) */
export function backupDue(lastBackup: number, hasData: boolean, now = Date.now()): boolean {
  return hasData && now - lastBackup > 7 * 86_400_000;
}

const HL_STOP = new Set(["של", "את", "על", "אל", "כי", "לא", "הוא", "היא", "זה", "זו", "גם", "אבל", "אם", "או", "כל", "מה", "יש", "אין", "רק", "עוד", "כך", "לפי", "אחר", "שלא", "אינו", "אינה", "שהוא", "שיש", "כמו", "בין", "דבר", "ולא"]);

/** מילות מפתח מתמצית שיטה: מילים עבריות של 3 אותיות ומעלה, בלי מילות קישור, עד 8 */
export function keywordsOf(text: string, max = 8): string[] {
  const words = text
    .replace(/[֑-ׇ]/g, "")
    .split(/[^א-ת]+/)
    .filter((w) => w.length >= 3 && !HL_STOP.has(w));
  return [...new Set(words)].sort((a, b) => b.length - a.length).slice(0, max);
}

/** עוטף ב-<mark> מופעים של המילים בתוך HTML (רק בטקסט, לא בתגים); סובל ניקוד וטעמים בין האותיות */
export function highlightKeywords(html: string, words: string[]): string {
  const ws = words.filter((w) => /^[א-ת]{3,}$/.test(w));
  if (!ws.length) return html;
  const pat = ws.map((w) => [...w].map((c) => `${c}[\\u0591-\\u05C7]*`).join("")).join("|");
  const re = new RegExp(`(${pat})`, "g");
  return html
    .split(/(<[^>]+>)/)
    .map((part) => (part.startsWith("<") ? part : part.replace(re, '<mark class="kw-mark">$1</mark>')))
    .join("");
}

/** ההצעות ששלחתי מהדפדפן הזה (לבדיקת סטטוס: אושרה / נדחתה + תגובת העורך) */
export interface MySuggestion {
  id: string;
  topic: string;
  at: number;
  /** הסטטוס האחרון שראינו (כדי להודיע פעם אחת על שינוי) */
  seen?: "PENDING" | "APPROVED" | "REJECTED";
}
export const mySuggestionsStore = createLocalStore<MySuggestion[]>("sefer:my-suggestions", [], (raw) => (Array.isArray(raw) ? (raw as MySuggestion[]).slice(0, 50) : []));

/** הקטע האחרון שנבחר בכל פרק (urlRef → מספר קטע) */
export const lastSegmentStore = createLocalStore<Record<string, number>>("sefer:last-segment", {}, (raw) => (isObj(raw) ? (raw as Record<string, number>) : {}));
/** גודל הטקסט שנשמר לכל תצוגה (נקייה / רציפה / צורת הדף) */
export const scaleByViewStore = createLocalStore<Record<string, number>>("sefer:scale-by-view", {}, (raw) => (isObj(raw) ? (raw as Record<string, number>) : {}));

/** מהירות הקראה לכל ספר (נשמרת כשמשנים מהירות בסרגל ההקראה) */
export const ttsRateByBookStore = createLocalStore<Record<string, number>>("sefer:tts-rate-by-book", {}, (raw) => (isObj(raw) ? (raw as Record<string, number>) : {}));

/** פירושים שכבר נקראו (מזהים; עד 3000 האחרונים) */
export const readCommentsStore = createLocalStore<string[]>("sefer:read-comments", [], (raw) => (Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string").slice(-3000) : []));
export function markCommentRead(id: string): void {
  readCommentsStore.set((l) => (l.includes(id) ? l : [...l.slice(-2999), id]));
}
