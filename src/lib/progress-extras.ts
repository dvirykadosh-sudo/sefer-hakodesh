// עזרים טהורים להתקדמות האישית: נקודות ורמות, מפת התקדמות לפי קורפוס, חזרות, לוח חודשי, יעד לתאריך.
// בלי תלות בדפדפן — נבדקים ב-selftest.

import { BOOKS, bookSections, type Corpus } from "./catalog";
import type { StudyStats } from "./stats";

export const LEVELS: { min: number; name: string }[] = [
  { min: 0, name: "מתחיל" },
  { min: 50, name: "תלמיד" },
  { min: 150, name: "שוקד" },
  { min: 400, name: "בקי" },
  { min: 1000, name: "חריף" },
  { min: 2500, name: "למדן" },
  { min: 5000, name: "תלמיד חכם" },
  { min: 10000, name: "גאון" },
];

/** נקודה לכל קטע, 10 לכל פרק/דף שהושלם, נקודה לכל 5 דקות */
export function studyPoints(s: StudyStats): number {
  const seg = Object.values(s.segments).reduce((a, b) => a + b, 0);
  const done = Object.values(s.refs).filter((r) => r.completedAt).length;
  const min = Object.values(s.minutes).reduce((a, b) => a + b, 0);
  return seg + done * 10 + Math.floor(min / 5);
}

export function levelOf(points: number): { index: number; name: string; points: number; next: number | null; progress: number } {
  let i = 0;
  while (i + 1 < LEVELS.length && points >= LEVELS[i + 1].min) i++;
  const next = LEVELS[i + 1]?.min ?? null;
  const progress = next === null ? 1 : (points - LEVELS[i].min) / (next - LEVELS[i].min);
  return { index: i, name: LEVELS[i].name, points, next, progress };
}

export interface MosaicCell {
  en: string;
  he: string;
  group: string;
  studied: number;
  completed: number;
  total: number;
}

/** לכל ספר בקורפוס: כמה פרקים/עמודים נלמדו והושלמו */
export function corpusMosaic(s: StudyStats, corpus: Corpus): MosaicCell[] {
  const byBook = new Map<string, { studied: number; completed: number }>();
  for (const [urlRef, r] of Object.entries(s.refs)) {
    const book = urlRef.slice(0, urlRef.lastIndexOf("."));
    const e = byBook.get(book) ?? { studied: 0, completed: 0 };
    e.studied++;
    if (r.completedAt) e.completed++;
    byBook.set(book, e);
  }
  return BOOKS.filter((b) => b.corpus === corpus).map((b) => {
    const e = byBook.get(b.en.replace(/ /g, "_")) ?? { studied: 0, completed: 0 };
    return { en: b.en, he: b.he, group: b.group, ...e, total: bookSections(b).length };
  });
}

/** "למדת את זה לפני שבוע/חודש" — פרקים שהושלמו לפני 7 או 30 יום (±יום) */
export function reviewDue(s: StudyStats, now = new Date()): { urlRef: string; heRef: string; ago: 7 | 30 }[] {
  const day = 86_400_000;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const out: { urlRef: string; heRef: string; ago: 7 | 30 }[] = [];
  for (const [urlRef, r] of Object.entries(s.refs)) {
    if (!r.completedAt) continue;
    const d = Math.round((start - new Date(new Date(r.completedAt).toDateString()).getTime()) / day);
    if (d >= 6 && d <= 8) out.push({ urlRef, heRef: r.heRef, ago: 7 });
    else if (d >= 29 && d <= 31) out.push({ urlRef, heRef: r.heRef, ago: 30 });
  }
  return out.sort((a, b) => a.ago - b.ago);
}

/** דקות ממוצעות לפרק/דף שהושלם (null בלי סיומים) */
export function avgMinutesPerUnit(s: StudyStats): number | null {
  const done = Object.values(s.refs).filter((r) => r.completedAt).length;
  if (!done) return null;
  const min = Object.values(s.minutes).reduce((a, b) => a + b, 0);
  return Math.round(min / done);
}

/** דקות לפי ספר, מהגבוה לנמוך */
export function minutesByBook(s: StudyStats): { en: string; he: string; minutes: number }[] {
  return Object.entries(s.books ?? {})
    .map(([en, minutes]) => ({ en, he: BOOKS.find((b) => b.en === en)?.he ?? en, minutes }))
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
}

/** לוח חודשי: שבועות (ראשון–שבת), תאים ריקים מחוץ לחודש */
export function monthGrid(year: number, month0: number): (Date | null)[][] {
  const first = new Date(year, month0, 1);
  const days = new Date(year, month0 + 1, 0).getDate();
  const cells: (Date | null)[] = Array(first.getDay()).fill(null);
  for (let d = 1; d <= days; d++) cells.push(new Date(year, month0, d));
  while (cells.length % 7) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** יעד: כמה יחידות ביום כדי לסיים עד תאריך (כולל יום ההתחלה ויום הסיום) */
export function perDayForDeadline(units: number, start: string, end: string): number | null {
  const [a, b] = [start, end].map((k) => {
    const [y, m, d] = k.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  });
  const days = Math.round((b - a) / 86_400_000) + 1;
  if (!(days > 0) || units <= 0) return null;
  return Math.max(1, Math.ceil(units / days));
}

/**
 * מיזוג גיבוי לתוך הנתונים הקיימים (במקום דריסה): מערכים — איחוד בלי כפילויות;
 * אובייקטים — מיזוג רקורסיבי; מספרים — הגדול מביניהם; אחרת — הערך הקיים נשמר.
 */
export function mergeBackupValue(current: unknown, incoming: unknown): unknown {
  if (current === undefined || current === null) return incoming;
  if (incoming === undefined || incoming === null) return current;
  if (Array.isArray(current) && Array.isArray(incoming)) {
    const seen = new Set(current.map((x) => JSON.stringify(x)));
    return [...current, ...incoming.filter((x) => !seen.has(JSON.stringify(x)))];
  }
  if (typeof current === "object" && typeof incoming === "object" && !Array.isArray(current) && !Array.isArray(incoming)) {
    const out: Record<string, unknown> = { ...(current as Record<string, unknown>) };
    for (const [k, v] of Object.entries(incoming as Record<string, unknown>)) out[k] = mergeBackupValue(out[k], v);
    return out;
  }
  if (typeof current === "number" && typeof incoming === "number") return Math.max(current, incoming);
  return current;
}

/** תגיות בהערה: מילים שמתחילות ב-# (עברית, אנגלית, ספרות, _ ו-־) */
export function noteTags(text: string | undefined): string[] {
  if (!text) return [];
  return [...new Set([...text.matchAll(/(^|\s)#([\p{L}\p{N}_־-]{1,30})/gu)].map((m) => m[2]))];
}

export interface YearSummary {
  year: number;
  minutes: number;
  segments: number;
  days: number;
  longestStreak: number;
  bestMonth: { month0: number; minutes: number } | null;
  completed: number;
  started: number;
}

/** "שנה בלימוד": סיכום שנה קלנדרית מתוך הסטטיסטיקה המקומית */
export function yearSummary(s: StudyStats, year: number): YearSummary {
  const days = new Set<string>();
  const months = Array(12).fill(0) as number[];
  let minutes = 0;
  let segments = 0;
  for (const [k, v] of Object.entries(s.minutes)) {
    if (!k.startsWith(`${year}-`)) continue;
    minutes += v;
    months[Number(k.slice(5, 7)) - 1] += v;
    if (v > 0) days.add(k);
  }
  for (const [k, v] of Object.entries(s.segments)) {
    if (!k.startsWith(`${year}-`)) continue;
    segments += v;
    if (v > 0) days.add(k);
  }
  const sorted = [...days].sort();
  let longest = 0;
  let run = 0;
  let prev = 0;
  for (const k of sorted) {
    const t = Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)));
    run = prev && t - prev === 86_400_000 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = t;
  }
  const bm = months.reduce((b, m, i) => (m > (b?.minutes ?? 0) ? { month0: i, minutes: m } : b), null as YearSummary["bestMonth"]);
  const inYear = (t: number) => new Date(t).getFullYear() === year;
  const refs = Object.values(s.refs);
  return {
    year,
    minutes,
    segments,
    days: days.size,
    longestStreak: longest,
    bestMonth: bm,
    completed: refs.filter((r) => r.completedAt && inYear(r.completedAt)).length,
    started: refs.filter((r) => inYear(r.firstAt)).length,
  };
}
