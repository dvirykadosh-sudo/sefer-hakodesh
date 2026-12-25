import { holidayOn } from "@/data/holidays";
import { PARASHOT } from "@/data/parashot";
import type { SceneName } from "@/components/ui/PageScene";
import { hdate, isLeap, isoOf, parashaOf, plus, roshHashana, type HDate } from "./hebrew-year";
import { hebrewDateParts } from "./lashon";
import { toHebrewNumeral } from "./refs";

export interface DayCell { iso: string; d: number; he: string; civil: string; dow: number; parasha?: string; note?: string; fest?: boolean }
export interface MonthPage { key: string; he: string; year: string; scene: SceneName; civil: string; days: DayCell[] }
const MONTHS: [test: RegExp, he: string, scene: SceneName][] = [
  [/^Tish/, "תשרי", "tishrei"], [/^(Hesh|Mar)/, "חשוון", "first-rain"], [/^Kis/, "כסלו", "chanukah"], [/^Tev/, "טבת", "nightfall"], [/^Sh/, "שבט", "tu-bishvat"], [/^Adar I$/, "אדר א׳", "almond"], [/^Adar II$/, "אדר ב׳", "purim"], [/^Adar$/, "אדר", "purim"],
  [/^Nis/, "ניסן", "seder"], [/^Iy/, "אייר", "lag-baomer"], [/^Siv/, "סיוון", "sinai"], [/^Tam/, "תמוז", "vineyard"], [/^Av/, "אב", "kotel"], [/^El/, "אלול", "elul-shofar"],
];
const lastAdar = (h: HDate) => h.m === (isLeap(h.y) ? "Adar II" : "Adar");
/** צום ביום הזה, כולל דחיית צום שחל בשבת */
export function fastOn(d: Date): string | null {
  const h = hdate(d), sun = d.getUTCDay() === 0, sat = d.getUTCDay() === 6, on = (day: number) => (h.d === day && !sat) || (h.d === day + 1 && sun);
  if (h.m.startsWith("Tish") && on(3)) return "צום גדליה";
  if (h.m.startsWith("Tev") && h.d === 10) return "עשרה בטבת";
  if (lastAdar(h) && ((h.d === 13 && !sat) || (h.d === 11 && d.getUTCDay() === 4))) return "תענית אסתר";
  if (h.m.startsWith("Tam") && on(17)) return "י״ז בתמוז";
  if (h.m === "Av" && on(9)) return "תשעה באב";
  return null;
}
function festival(d: Date): string | null {
  const h = hdate(d);
  if (h.m.startsWith("Iy") && h.d === 18) return "ל״ג בעומר";
  // holidayOn עובד עם יום מקומי, לא UTC
  const x = holidayOn(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), hebrewDateParts);
  if (!x || x.holiday.id === "tisha-beav") return null;
  if (x.holiday.id === "pesach" && x.day && x.day > 1) return x.day === 7 ? "שביעי של פסח" : "חול המועד";
  if (x.holiday.id === "sukkot" && x.day && x.day > 1) return "חול המועד";
  return x.holiday.id === "chanukah" && x.day ? `חנוכה, נר ${toHebrewNumeral(x.day)}` : x.holiday.he;
}
const WORK = new Set(["חול המועד", "פורים", "ט״ו בשבט", "ל״ג בעומר"]);
/** כל חודשי השנה העברית, לפי לוח ארץ ישראל */
export function yearPages(y: number): MonthPage[] {
  const out: MonthPage[] = [], end = roshHashana(y + 1);
  for (let d = roshHashana(y); d < end; d = plus(d, 1)) {
    const h = hdate(d), dow = d.getUTCDay();
    if (h.d === 1) { const m = MONTHS.find(([t]) => t.test(h.m))!; out.push({ key: h.m, he: m[1], year: toHebrewNumeral(y % 1000), scene: m[2], civil: "", days: [] }); }
    const fest = festival(d), fast = fastOn(d), rosh = h.d === 30 || (h.d === 1 && !h.m.startsWith("Tish")) ? "ראש חודש" : null, p = dow === 6 ? parashaOf(d) : [];
    out[out.length - 1].days.push({ iso: isoOf(d), d: h.d, he: toHebrewNumeral(h.d), civil: `${d.getUTCDate()}.${d.getUTCMonth() + 1}`, dow, parasha: p.length ? p.map((n) => PARASHOT[n - 1].he).join(", ") : undefined, note: [fest, fast, rosh].filter(Boolean).join(", ") || undefined, fest: !!fest && !WORK.has(fest) && !fest.startsWith("חנוכה") });
  }
  const f = new Intl.DateTimeFormat("he-IL", { month: "long", year: "numeric", timeZone: "UTC" });
  for (const m of out) { const a = f.format(new Date(`${m.days[0].iso}T12:00:00Z`)), b = f.format(new Date(`${m.days[m.days.length - 1].iso}T12:00:00Z`)); m.civil = a === b ? a : a.slice(-4) === b.slice(-4) ? `${a.slice(0, -5)}, ${b}` : `${a}, ${b}`; }
  return out;
}
