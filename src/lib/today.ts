import type { DayTimes, ShabbatTimes } from "./zmanim";

/** שעת היום לציור השמיים: שחר, יום, בין ערביים או לילה */
export type SkyPhase = "dawn" | "day" | "dusk" | "night";
export function skyPhase(now: Date, t: DayTimes): SkyPhase {
  const m = 60_000, n = now.getTime();
  if (!t.alot || !t.sunrise || !t.sunset || !t.tzeit) return "day";
  if (n < t.alot.getTime() || n >= t.tzeit.getTime()) return "night";
  if (n < t.sunrise.getTime() + 45 * m) return "dawn";
  return n < t.sunset.getTime() - 50 * m ? "day" : "dusk";
}

/** חול, ערב שבת (מחצות יום שישי בערך), שבת, או מוצאי שבת עד חצות הלילה */
export function shabbatPhase(now: Date, t: ShabbatTimes): "week" | "eve" | "shabbat" | "after" {
  const n = now.getTime(), c = t.candles?.getTime(), h = t.havdalah?.getTime();
  if (!c || !h || n < c - 6 * 3_600_000) return "week";
  return n < c ? "eve" : n < h ? "shabbat" : "after";
}

/** כמה עבר מהשבוע שבין צאת השבת הקודמת לכניסת השבת: 0 עד 1 */
export function weekShare(now: Date, t: ShabbatTimes): number {
  if (!t.candles || !t.havdalah) return 0;
  const end = t.candles.getTime(), start = t.havdalah.getTime() - 7 * 86_400_000;
  return Math.min(1, Math.max(0, (now.getTime() - start) / (end - start)));
}

/** "יומיים ו-3 שעות", "שעה ו-12 דקות" */
export function untilText(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000)), d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  const days = d === 1 ? "יום" : d === 2 ? "יומיים" : `${d} ימים`, hours = h === 1 ? "שעה" : h === 2 ? "שעתיים" : `${h} שעות`, mins = m === 1 ? "דקה" : `${m} דקות`;
  const and = (s: string) => (/^\d/.test(s) ? ` ו-${s}` : ` ו${s}`);
  if (d) return days + (h ? and(hours) : "");
  if (h) return hours + (m ? and(mins) : "");
  return mins;
}
