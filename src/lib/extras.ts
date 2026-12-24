// עזרים טהורים לשדרוגי שלב 11 (ללא תלות בדפדפן) — נבדקים ב-selftest.

import { BOOKS, bookUnits, type Book } from "./catalog";
import { stripHtml } from "./text-utils";

/** מספר המילים בטקסט HTML */
export function countWords(htmls: string[]): number {
  return htmls.reduce((n, h) => n + stripHtml(h).split(/\s+/).filter(Boolean).length, 0);
}

/** זמן קריאה משוער בדקות (טקסט מנוקד בעיון: כ-90 מילים לדקה), לפחות דקה */
export function readingMinutes(words: number, wpm = 90): number {
  return Math.max(1, Math.round(words / wpm));
}

/** מספר הימים מאז 1.1.1970 לפי שעון מקומי — מתחלף בחצות */
export function localDayNumber(d = new Date()): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

/** פריט היום מתוך רשימה — יציב לאורך היום, מתחלף כל יום */
export function itemOfDay<T>(items: T[], d = new Date()): T | null {
  if (!items.length) return null;
  return items[localDayNumber(d) % items.length];
}

/** יחידת לימוד אקראית (פרק/עמוד) מכל הספרייה. rand: פונקציה 0..1 (לבדיקות) */
export function randomUnit(rand: () => number = Math.random, books: Book[] = BOOKS): string {
  // חיבור שמחולק לכמה "ספרים" (תנחומא, זוהר) נספר פעם אחת, כדי שלא ישתלט על ההגרלה
  const works = new Map<string, Book[]>();
  for (const b of books) {
    const k = b.path ?? b.en;
    works.set(k, [...(works.get(k) ?? []), b]);
  }
  const parts = [...works.values()][Math.floor(rand() * works.size)];
  const book = parts[Math.floor(rand() * parts.length)];
  const units = bookUnits(book);
  return units[Math.floor(rand() * units.length)] ?? units[0];
}

/** ברכה לפי השעה */
export function greeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "בוקר טוב";
  if (hour >= 12 && hour < 17) return "צהריים טובים";
  if (hour >= 17 && hour < 22) return "ערב טוב";
  return "לילה טוב";
}

/**
 * תאריך מתוך שאלה: "מחר", "מחרתיים", "אתמול", "שלשום", "בעוד 3 ימים/שבועות", "לפני 2 ימים",
 * "25/12/2026", "25.12", "2026-12-25". מחזיר null כשאין תאריך (= היום).
 */
export function parseDateExpr(text: string, now: Date): Date | null {
  const day = (offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const t = ` ${text.replace(/["״'׳?]/g, "").replace(/\s+/g, " ")} `;
  if (/ (ב)?מחרתיים /.test(t)) return day(2);
  if (/ (ו)?מחר /.test(t)) return day(1);
  if (/ שלשום /.test(t)) return day(-2);
  if (/ אתמול /.test(t)) return day(-1);
  const rel = t.match(/ (בעוד|לפני) (\d{1,3}|שבוע|יום|חודש) ?(ימים|יום|שבועות|שבוע)? /);
  if (rel) {
    const n = /^\d+$/.test(rel[2]) ? Number(rel[2]) : 1;
    const unit = rel[3] ?? (rel[2] === "שבוע" ? "שבוע" : rel[2] === "חודש" ? "חודש" : "יום");
    const days = unit.startsWith("שבוע") ? n * 7 : unit === "חודש" ? n * 30 : n;
    return day(rel[1] === "בעוד" ? days : -days);
  }
  const iso = t.match(/ (\d{4})-(\d{1,2})-(\d{1,2}) /);
  if (iso) return valid(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const dm = t.match(/ ב?-?(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))? /);
  if (dm) {
    let y = dm[3] ? Number(dm[3]) : now.getFullYear();
    if (y < 100) y += 2000;
    return valid(y, Number(dm[2]), Number(dm[1]));
  }
  return null;
}

function valid(y: number, m: number, d: number): Date | null {
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d ? dt : null;
}
