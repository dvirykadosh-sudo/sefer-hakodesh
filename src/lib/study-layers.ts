// עזרים טהורים לשכבות מסך הלימוד (סבב 9): היקף סימון החכמים, מרקר חופשי וזיהוי ציטוט פסוק.

import type { Corpus } from "./catalog";

/** ספרות חז״ל — בה בלבד מסומנים תנאים ואמוראים */
export const isChazal = (c: Corpus | null): boolean => !!c && ["MISHNAH", "BAVLI", "YERUSHALMI", "TOSEFTA", "MIDRASH"].includes(c);

export type MarkColor = "yellow" | "green" | "pink";
export interface Mark {
  start: number;
  end: number;
  color: MarkColor;
}

/** ניקוד וטעמים (לא כולל מקף) — לא נספרים, כדי שהסימון יישמר גם כשמשנים את תצוגת הניקוד */
const isPoint = (ch: string) => /[֑-ֽֿ-ׇ]/.test(ch);

/** מיקום בטקסט הגולמי -> מספר האותיות שלפניו */
export function toBase(text: string, raw: number): number {
  let n = 0;
  for (let i = 0; i < Math.min(raw, text.length); i++) if (!isPoint(text[i])) n++;
  return n;
}

/** מספר אותיות -> מיקום בטקסט הגולמי (לפני האות הבאה, כך שניקוד האות האחרונה נכלל) */
export function toRaw(text: string, base: number): number {
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    if (isPoint(text[i])) continue;
    if (n === base) return i;
    n++;
  }
  return text.length;
}

/** מסיר את התחום [start,end) מהסימונים (חותך חפיפות) */
export function eraseRange(marks: Mark[], start: number, end: number): Mark[] {
  return marks.flatMap((m) => {
    if (m.end <= start || m.start >= end) return [m];
    const out: Mark[] = [];
    if (m.start < start) out.push({ ...m, end: start });
    if (m.end > end) out.push({ ...m, start: end });
    return out;
  });
}

export function addMark(marks: Mark[], mark: Mark): Mark[] {
  if (mark.end <= mark.start) return marks;
  return [...eraseRange(marks, mark.start, mark.end), mark].sort((a, b) => a.start - b.start);
}

const words = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/[֑-ֽֿ-ׇ]/g, "")
    .replace(/[^א-ת]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

/** רצף המילים הארוך ביותר מהפסוק שמופיע בקטע (לפחות שתי מילים), או מחרוזת ריקה */
export function quotedWords(segmentHtml: string, verseHtml: string): string {
  const a = words(segmentHtml);
  const b = words(verseHtml);
  let best = 0;
  let at = 0;
  let prev = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const row = new Array<number>(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] !== b[j - 1]) continue;
      row[j] = prev[j - 1] + 1;
      if (row[j] > best) [best, at] = [row[j], j];
    }
    prev = row;
  }
  return best >= 2 ? b.slice(at - best, at).join(" ") : "";
}
