import { hebrewDateParts } from "./lashon";

/** עזרי תאריך להלכה היומית (טהורים — נבדקים ביחידה) */
export const HALACHA_RANGE_DAYS = 400;

export const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** התאריך היום לפי שעון ירושלים, כ-YYYY-MM-DD */
export function todayIso(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function parseIso(s: string | undefined | null): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return isNaN(d.getTime()) || d.getMonth() !== Number(m[2]) - 1 ? null : d;
}

export function addDays(iso: string, n: number): string {
  const d = parseIso(iso)!;
  d.setDate(d.getDate() + n);
  return toIso(d);
}

export function inRange(iso: string, now = new Date()): boolean {
  const d = parseIso(iso);
  return !!d && Math.abs(d.getTime() - now.getTime()) <= HALACHA_RANGE_DAYS * 86_400_000;
}

/** "יום חמישי, י״ד בטבת תשפ״ז" */
export function hebrewDate(d: Date): string {
  const text = hebrewDateParts(d)?.text;
  return text ? `${new Intl.DateTimeFormat("he-IL", { weekday: "long" }).format(d)}, ${text}` : "";
}
export const gregDate = (d: Date) => new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long", year: "numeric" }).format(d);

/** כל ימי החודש של תאריך נתון (YYYY-MM-DD) */
export function monthDays(iso: string): string[] {
  const d = parseIso(iso)!;
  const n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return Array.from({ length: n }, (_, i) => toIso(new Date(d.getFullYear(), d.getMonth(), i + 1, 12)));
}
