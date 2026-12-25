import { hdate, isLeap, isoOf, plus, type HDate } from "./hebrew-year";

/** חשבון המולד: בהר״ד, ועוד כ״ט י״ב תשצ״ג לכל חודש. הכול בחלקים (1080 בשעה) */
const DAYP = 25920, MONTH = 29 * DAYP + 12 * 1080 + 793, BAHARAD = 5 * 1080 + 204;
const HE = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
/** חודשים מאז מולד תוהו ועד תשרי של השנה */
const monthsTo = (y: number) => Math.floor((235 * (y - 1) + 1) / 19);
/** א׳ בתשרי של שנה א׳ (יום שני) כמספר ימים מ-1970 */
const EPOCH = -2092590;
export interface Molad { day: number; hour: number; min: number; parts: number; text: string; at: Date }
/** n: מספר חודשים אחרי תשרי. השעון הוא זמן ירושלים הממוצע */
export function molad(y: number, n: number): Molad {
  const p = BAHARAD + (monthsTo(y) + n) * MONTH, d = Math.floor(p / DAYP), rest = p % DAYP, h18 = Math.floor(rest / 1080), left = rest % 1080;
  // היום העברי מתחיל בערב: שעה 0 היא 18:00 של היום הקודם
  const hour = (h18 + 18) % 24, min = Math.floor(left / 18), parts = left % 18, civil = EPOCH + d - (h18 < 6 ? 1 : 0), day = (((civil + 4) % 7) + 7) % 7;
  // ירושלים: 35.235 מעלות מזרח, כלומר 2:20:56 לפני גריניץ׳
  const at = new Date(civil * 86_400_000 + (hour * 3600 + min * 60 + (parts * 10) / 3) * 1000 - 8456_000);
  const wd = h18 < 6 ? `ליל ${HE[(day + 1) % 7]}` : `יום ${HE[day]}`;
  return { day, hour, min, parts, at, text: `${wd}, ${hour}:${String(min).padStart(2, "0")} ו-${parts} חלקים` };
}
/** מיקום החודש אחרי תשרי */
export function monthIndex(h: HDate): number {
  const l = isLeap(h.y), names = [/^Tish/, /^(Hesh|Mar)/, /^Kis/, /^Tev/, /^Sh/, ...(l ? [/^Adar I$/, /^Adar II$/] : [/^Adar/]), /^Nis/, /^Iy/, /^Siv/, /^Tam/, /^Av/, /^El/];
  return names.findIndex((r) => r.test(h.m));
}
const CIVIL = "Asia/Jerusalem";
export function moonFor(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`), h = hdate(d), m = molad(h.y, monthIndex(h)), next = molad(h.y, monthIndex(h) + 1);
  const t = (x: Date) => new Intl.DateTimeFormat("he-IL", { timeZone: CIVIL, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(x), add = (days: number, parts = 0) => new Date(m.at.getTime() + days * 86_400_000 + (parts * 10_000) / 3);
  const half = MONTH / 2;
  let first = d; while (hdate(first).d !== 1) first = plus(first, -1);
  let after = plus(first, 27); while (hdate(after).d !== 1) after = plus(after, 1);
  return { h, molad: m, next, phase: (((d.getTime() + 6 * 3_600_000 - m.at.getTime()) / 86_400_000) / 29.530594 + 1) % 1, roshChodesh: isoOf(first), nextRosh: isoOf(after), nextTwo: hdate(plus(after, -1)).d === 30, times: { three: t(add(3)), seven: t(add(7)), rema: t(new Date(m.at.getTime() + (half * 10_000) / 3)), sa: t(add(15)) } };
}
