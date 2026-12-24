import { hdate, hebrewBirthday, isoOf, plus, utc } from "./hebrew-year";

/** ימי הזיכרון הבאים לפי תאריך הפטירה. evening = הפטירה הייתה אחרי השקיעה */
export function yahrzeits(iso: string, evening: boolean, today: string, n = 5): { days: string[]; ask: boolean } {
  const b = hdate(plus(utc(iso), evening ? 1 : 0)), now = hdate(utc(today)).y, days: string[] = [];
  for (let y = Math.max(now, b.y + 1); days.length < n && y < now + n + 3; y++) { const d = isoOf(hebrewBirthday(b, y)); if (d >= today) days.push(d); }
  return { days, ask: b.m.startsWith("Adar") || b.d === 30 };
}
