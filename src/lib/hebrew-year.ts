/** לוח עברי וסדר הפרשות בארץ ישראל, מחושבים במכשיר. כך תאריך לידה לא נשלח לשום מקום */
export interface HDate { y: number; m: string; d: number }
const DAY = 86_400_000;
let fmt: Intl.DateTimeFormat | null = null;
/** כל התאריכים הם חצות היום לפי UTC */
export const utc = (iso: string) => new Date(`${iso}T12:00:00Z`);
export const isoOf = (d: Date) => d.toISOString().slice(0, 10);
export const plus = (d: Date, n: number) => new Date(d.getTime() + n * DAY);

export function hdate(d: Date): HDate {
  fmt ??= new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const p = fmt.formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { y: Number.parseInt(g("year"), 10), m: g("month"), d: Number.parseInt(g("day"), 10) };
}
export const isLeap = (y: number) => (7 * y + 1) % 19 < 7;

/** היום הראשון שבו מתקיים התנאי, החל מ-from */
function seek(from: Date, ok: (h: HDate) => boolean, max = 400): Date | null {
  for (let i = 0; i < max; i++) { const d = plus(from, i); if (ok(hdate(d))) return d; }
  return null;
}
const newYears = new Map<number, Date>();
export function roshHashana(y: number): Date {
  const hit = newYears.get(y);
  if (hit) return hit;
  const d = seek(new Date(Date.UTC(y - 3761, 7, 25, 12)), (h) => h.y === y && h.m.startsWith("Tish") && h.d === 1, 60)!;
  newYears.set(y, d);
  return d;
}

/** יום ההולדת העברי בשנה y, כולל אדר ול׳ בחשוון ובכסלו */
export function hebrewBirthday(b: HDate, y: number): Date {
  const start = roshHashana(y);
  let m = b.m;
  if (m.startsWith("Adar")) m = isLeap(y) ? (isLeap(b.y) ? m : "Adar II") : "Adar";
  const exact = seek(start, (h) => h.m === m && h.d === b.d, 390);
  if (exact) return exact;
  // ל׳ בחודש שהשנה חסר: יום אחרי כ״ט, שהוא ראש החודש הבא
  return plus(seek(start, (h) => h.m === m && h.d === 29, 390)!, 1);
}

const JOIN: Record<number, true> = { 22: true, 27: true, 29: true, 32: true, 42: true };
/** מספרי הפרשות (1 עד 53) לשבת, או [] בשבת של חג */
const tables = new Map<number, Map<string, number[]>>();
function yearTable(y: number): Map<string, number[]> {
  const hit = tables.get(y);
  if (hit) return hit;
  const rh = roshHashana(y), next = roshHashana(y + 1);
  const pesach = seek(plus(rh, 170), (h) => h.m.startsWith("Nis") && h.d === 15)!;
  const shavuot = plus(pesach, 50);
  const av9 = seek(plus(pesach, 100), (h) => (h.m === "Av") && h.d === 9)!;
  const out = new Map<string, number[]>();
  // הפרשיות מבראשית ועד השבת שלפני ראש השנה הבא
  let s = plus(rh, 22);
  while (s.getUTCDay() !== 6) s = plus(s, 1);
  const all: Date[] = [];
  for (; s < next; s = plus(s, 7)) {
    const inPesach = s >= pesach && s <= plus(pesach, 6);
    if (inPesach || isoOf(s) === isoOf(shavuot)) out.set(isoOf(s), []);
    else all.push(s);
  }
  const before = all.filter((d) => d < pesach), mid = all.filter((d) => d > pesach && d <= av9), end = all.filter((d) => d > av9);
  let p = 1;
  const fill = (days: Date[], joins: Set<number>) => { for (const d of days) { const two = joins.has(p); out.set(isoOf(d), two ? [p, p + 1] : [p]); p += two ? 2 : 1; } };
  fill(before, new Set(!isLeap(y) && before.length < 25 ? [22] : []));
  // עד שבת דברים (44) שלפני תשעה באב
  const lack = 44 - p + 1 - mid.length;
  fill(mid, new Set([42, 27, 29, 32].filter((x) => x >= p && JOIN[x]).slice(0, Math.max(0, lack))));
  const free = freeInTishri(y + 1);
  fill(end, new Set(free.length < 2 ? [51] : []));
  tables.set(y, out);
  return out;
}
/** השבתות בין ראש השנה לסוכות שאינן ראש השנה או יום כיפור */
function freeInTishri(y: number): Date[] {
  const rh = roshHashana(y);
  return Array.from({ length: 14 }, (_, i) => i).filter((i) => i > 1 && i !== 9).map((i) => plus(rh, i)).filter((d) => d.getUTCDay() === 6);
}
export function parashaOf(shabbat: Date): number[] {
  const h = hdate(shabbat);
  if (h.m.startsWith("Tish") && h.d < 23) {
    const free = freeInTishri(h.y), i = free.findIndex((d) => isoOf(d) === isoOf(shabbat));
    return i < 0 ? [] : [free.length === 2 && i === 0 ? 52 : 53];
  }
  return yearTable(h.y).get(isoOf(shabbat)) ?? [];
}

export function mitzvah(birthIso: string, girl: boolean, evening: boolean) {
  const birth = hdate(plus(utc(birthIso), evening ? 1 : 0));
  const day = hebrewBirthday(birth, birth.y + (girl ? 12 : 13));
  let shabbat = day;
  while (shabbat.getUTCDay() !== 6) shabbat = plus(shabbat, 1);
  return { birth: plus(utc(birthIso), evening ? 1 : 0), day, shabbat, parasha: parashaOf(shabbat) };
}

/** מה מוסיפים היום בתפילה, לפי נוסח עדות המזרח בארץ ישראל. d הוא התאריך העברי של היום */
export function prayerNotes(h: HDate): string[] {
  const i = h.m.startsWith("Tish") ? 1 : h.m.startsWith("Hesh") || h.m.startsWith("Mar") ? 2 : h.m.startsWith("Nis") ? 7 : /^(Iy|Siv|Tam|Av|El)/.test(h.m) ? 8 : 3;
  const rain = (i === 1 && h.d >= 23) || (i > 1 && i < 7) || (i === 7 && h.d <= 14);
  const out = [rain ? "משיב הרוח ומוריד הגשם" : "מוריד הטל"];
  out.push((i === 2 && h.d >= 7) || (i > 2 && i < 7) || (i === 7 && h.d <= 14) ? "ברך עלינו" : "ברכנו");
  if (h.d === 30 || (h.d === 1 && i !== 1)) out.push("יעלה ויבוא, ראש חודש");
  if (i === 1 && h.d <= 10) out.push("המלך הקדוש, המלך המשפט");
  if (h.m.startsWith("Kis") && h.d >= 25) out.push("על הנסים, חנוכה");
  return out;
}

/** היום בספירה לפי שעות היום: ט״ז בניסן הוא 1. מחוץ לתקופה: 0 או פחות, או יותר מ-49 */
export function omerDay(iso: string): number | null {
  const now = utc(iso), h = hdate(now);
  const back = h.m.startsWith("Nis") && h.d >= 15 ? h.d - 15 : h.m.startsWith("Iyar") ? h.d + 15 : h.m.startsWith("Sivan") && h.d <= 5 ? h.d + 44 : null;
  return back;
}
