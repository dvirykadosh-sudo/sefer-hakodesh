"use client";

// תוכניות לימוד אישיות. ההתקדמות נגזרת מהלימוד בפועל (פרקים שהושלמו בסטטיסטיקה),
// בתוספת סימון ידני "למדתי". נשמר בדפדפן בלבד.

import { BOOKS, bookUnits, findBook, type Book } from "./catalog";
import { createLocalStore } from "./local-store";
import { dayKey, type StudyStats } from "./stats";
import { hebrewDateParts } from "./lashon";
import { heRefFromUrl, toHebrewNumeral } from "./refs";

export interface Plan {
  id: string;
  title: string;
  emoji: string;
  /** מראי מקום לפי הסדר */
  units: string[];
  perDay: number;
  /** "YYYY-MM-DD" */
  start: string;
  /** סימונים ידניים: urlRef -> זמן */
  manual: Record<string, number>;
  /** סיום התוכנית (לתעודה) */
  finishedAt?: number;
  /** תוכנית מחזורית לפי יום בחודש העברי (תהילים לחודש): קבוצת יחידות לכל יום 1–30 */
  hebrewMonthDays?: string[][];
  /** ימים שדילגתם עליהם ("YYYY-MM-DD") — לא נספרים בפיגור */
  skipped?: string[];
}

export interface PlanTemplate {
  id: string;
  title: string;
  emoji: string;
  description: string;
  books: string[];
  perDay: number;
  /** יחידות מפורשות (במקום כל הספרים) */
  units?: string[];
}

const firstUnits = (en: string, n: number) => unitsForBooks([en]).slice(0, n);

const tanakhRange = (from: string, to: string) => {
  const i = BOOKS.findIndex((b) => b.en === from);
  const j = BOOKS.findIndex((b) => b.en === to);
  return BOOKS.slice(i, j + 1).map((b) => b.en);
};

export const PLAN_TEMPLATES: PlanTemplate[] = [
  { id: "avot", title: "פרקי אבות", emoji: "🌱", description: "פרק אחד בשבוע — כמנהג בין פסח לשבועות. 6 פרקים.", books: ["Pirkei Avot"], perDay: 1 },
  { id: "berakhot-mishnah", title: "משנה ברכות", emoji: "🌿", description: "תשעה פרקים בתשעה ימים — פתח לכל ששת סדרי משנה.", books: ["Mishnah Berakhot"], perDay: 1 },
  { id: "mishnah-berurah", title: "משנה ברורה — סימן ביום", emoji: "🕯️", description: "כל 697 הסימנים, סימן אחד ביום. סימנים ארוכים אפשר לחלק ליומיים.", books: ["Mishnah Berurah"], perDay: 1 },
  { id: "mesillat-yesharim", title: "מסילת ישרים", emoji: "🪜", description: "פרק ביום — ספר המוסר של הרמח״ל מתחילתו ועד סופו.", books: ["Mesillat Yesharim"], perDay: 1 },
  { id: "tehillim-month", title: "תהילים בחודש", emoji: "🎶", description: "150 פרקים ב-30 יום — חמישה פרקים ביום.", books: ["Psalms"], perDay: 5 },
  { id: "torah", title: "חמישה חומשי תורה", emoji: "📜", description: "187 פרקים, פרק ביום — חצי שנה של תורה עם רש״י ורמב״ן.", books: tanakhRange("Genesis", "Deuteronomy"), perDay: 1 },
  { id: "berakhot-bavli", title: "מסכת ברכות (בבלי)", emoji: "📚", description: "עמוד ביום — 125 עמודים, עם מפת המחלוקות.", books: ["Berakhot"], perDay: 1 },
  {
    id: "beginners",
    title: "מסלול מתחילים — 30 יום",
    emoji: "🌅",
    description: "פרק ביום מכל הארון: בריאת העולם, פרקי אבות, רות, יונה ומשנה ברכות. מתאים למי שרק מתחיל.",
    books: [],
    perDay: 1,
    units: [...firstUnits("Genesis", 10), ...firstUnits("Pirkei Avot", 6), ...firstUnits("Ruth", 4), ...firstUnits("Jonah", 4), ...firstUnits("Mishnah Berakhot", 6)],
  },
  { id: "tanakh-year", title: "כל התנ״ך בשנה", emoji: "📜", description: "929 פרקים, שלושה ביום. מסיימים בתוך כעשרה חודשים, ונשאר זמן להשלמות.", books: tanakhRange("Genesis", "II Chronicles"), perDay: 3 },
  { id: "trei-asar", title: "תרי עשר", emoji: "📜", description: "שנים עשר הנביאים, פרק ביום. 67 פרקים, מהושע ועד מלאכי.", books: tanakhRange("Hosea", "Malachi"), perDay: 1 },
  { id: "neviim-rishonim", title: "נביאים ראשונים", emoji: "⚔️", description: "יהושע, שופטים, שמואל ומלכים — שני פרקים ביום.", books: tanakhRange("Joshua", "II Kings"), perDay: 2 },
];

// ---------------------------------------------------------------------------
// תהילים לפי ימי החודש — החלוקה המסורתית (פרק קיט מתחלק בין כ״ה לכ״ו)
// ---------------------------------------------------------------------------

const TEHILLIM_DAYS: [number, number][] = [
  [1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59],
  [60, 65], [66, 68], [69, 71], [72, 76], [77, 78], [79, 82], [83, 87], [88, 89], [90, 96], [97, 103],
  [104, 105], [106, 107], [108, 112], [113, 118], [119, 119], [119, 119], [120, 134], [135, 139], [140, 144], [145, 150],
];
/** היחידות של יום 1–30 בחודש (בפרק קיט: א–צו ביום כ״ה, צז–קעו ביום כ״ו) */
export const TEHILLIM_MONTH: string[][] = TEHILLIM_DAYS.map(([a, b], i) =>
  i === 24 ? ["Psalms.119.1-96"] : i === 25 ? ["Psalms.119.97-176"] : Array.from({ length: b - a + 1 }, (_, k) => `Psalms.${a + k}`),
);

/** מה אומרים היום: ביום כ״ט בחודש חסר (29 יום) אומרים גם את של יום ל׳ */
export function tehillimForHebrewDay(day: number, monthLength: 29 | 30): string[] {
  if (day < 1 || day > 30) return [];
  if (day === 29 && monthLength === 29) return [...TEHILLIM_MONTH[28], ...TEHILLIM_MONTH[29]];
  return TEHILLIM_MONTH[day - 1];
}

/** היום בחודש העברי ואורך החודש (לפי לוח Intl; מתחלף בחצות) */
export function hebrewDayOfMonth(d = new Date()): { day: number; monthLength: 29 | 30 } | null {
  const p = hebrewDateParts(d);
  if (!p) return null;
  const t = new Date(d);
  t.setDate(t.getDate() + 1);
  const next = hebrewDateParts(t);
  return { day: p.day, monthLength: p.day === 29 && next?.day === 1 ? 29 : 30 };
}

/** קבוצת יחידות ביום עם פסוקים (Psalms.119.1-96) נספרת כגמורה כשהפרק עצמו הושלם */
const unitDone = (u: string, plan: Plan, stats: StudyStats) => {
  const base = u.replace(/\.\d+-\d+$/, "");
  return !!(plan.manual[u] || stats.refs[u]?.completedAt || stats.refs[base]?.completedAt);
};

// ---------------------------------------------------------------------------
// פרקי אבות בשבתות הקיץ (מנהג ארץ ישראל: הפרק הראשון בשבת שאחרי פסח, וממשיכים ברצף עד ראש השנה)
// ---------------------------------------------------------------------------

/** פרק אבות (1–6) לשבת בתאריך הנתון, או null מחוץ לעונה. date צריך להיות שבת. */
export function avotChapterForShabbat(date: Date): number | null {
  const p0 = hebrewDateParts(date);
  if (!p0) return null;
  // השבת הראשונה שבה לומדים: השבת הראשונה מכ״ב בניסן ואילך
  const d = new Date(date);
  let shabbatot = 0;
  for (let i = 0; i < 200; i++) {
    const p = hebrewDateParts(d);
    if (!p) return null;
    if (p.monthEn === "Tishri" || p.monthEn === "Adar" || p.monthEn === "Adar II" || p.monthEn === "Shevat") return null;
    if (d.getDay() === 6) {
      if (p.monthEn === "Nisan" && p.day < 22) break;
      shabbatot++;
    }
    if (p.monthEn === "Nisan" && p.day <= 22 && p.day >= 15) {
      // הגענו לפסח — כל השבתות שספרנו הן מהעונה
      if (d.getDay() !== 6 || p.day < 22) break;
    }
    d.setDate(d.getDate() - 1);
  }
  if (shabbatot === 0) return null;
  return ((shabbatot - 1) % 6) + 1;
}

/** השבת הקרובה (היום אם שבת) */
export function nextShabbat(from = new Date()): Date {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
  return d;
}

/** סימון "דילגתי על היום" — היום לא נספר בפיגור */
export function skipToday(id: string, today = dayKey()): void {
  plansStore.set((all) => all.map((p) => (p.id === id ? { ...p, skipped: [...new Set([...(p.skipped ?? []), today])] } : p)));
}

/** תווית ליחידה, כולל טווח פסוקים ("תהילים קי״ט, א–צו") */
export function unitLabel(u: string): string {
  const m = /^(.*\.\d+)\.(\d+)-(\d+)$/.exec(u);
  if (!m) return heRefFromUrl(u);
  return `${heRefFromUrl(m[1])}, ${toHebrewNumeral(+m[2])}–${toHebrewNumeral(+m[3])}`;
}
/** קישור הלימוד ליחידה (טווח → הפסוק הראשון בו) */
export const unitHref = (u: string) => u.replace(/-\d+$/, "");

/** כל עמודי הבבלי בסדר הש״ס, מהעמוד הנתון (לתוכנית "הדף היומי") */
export function bavliFrom(studyRef: string): string[] {
  const all = BOOKS.filter((b) => b.corpus === "BAVLI").flatMap((b) => bookUnits(b));
  const ref = /\d$/.test(studyRef) ? `${studyRef}a` : studyRef.replace(/[ab]?$/, (x) => x || "a");
  const i = all.indexOf(ref.replace(/^(.*\.\d+[ab]).*$/, "$1"));
  return i >= 0 ? all.slice(i) : [];
}

/** ייצוא התוכנית ליומן (iCalendar): אירוע של יום שלם לכל יום שנותר, עם היחידות של אותו יום. */
export function planToIcs(plan: Plan, stats: StudyStats, today = dayKey(), origin = ""): string {
  const pr = planProgress(plan, stats, today);
  const remaining = plan.units.filter((u) => !pr.done.has(u));
  const [y, m, d] = today.split("-").map(Number);
  const esc = (t: string) => t.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//sefer-hakodesh//plans//HE", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(plan.title)}`];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const days = Math.min(400, Math.ceil(remaining.length / plan.perDay));
  for (let i = 0; i < days; i++) {
    const units = remaining.slice(i * plan.perDay, (i + 1) * plan.perDay);
    const day = new Date(y, m - 1, d + i);
    const next = new Date(y, m - 1, d + i + 1);
    const k = (x: Date) => dayKey(x).replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${plan.id}-${k(day)}@sefer-hakodesh`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${k(day)}`,
      `DTEND;VALUE=DATE:${k(next)}`,
      `SUMMARY:${esc(`${plan.emoji} ${plan.title}: ${units.map(unitLabel).join(", ")}`)}`,
      ...(origin ? [`URL:${origin}/study/${encodeURIComponent(unitHref(units[0]))}`] : []),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export const plansStore = createLocalStore<Plan[]>("sefer:plans", [], (raw) => (Array.isArray(raw) ? (raw as Plan[]) : []));

export function unitsForBooks(books: string[]): string[] {
  return books.flatMap((en) => {
    const b = findBook(en);
    return b ? bookUnits(b) : [];
  });
}

export function createPlan(input: { title: string; emoji: string; books: string[]; perDay: number; start?: string; units?: string[]; hebrewMonthDays?: string[][] }): Plan {
  const plan: Plan = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    title: input.title,
    emoji: input.emoji,
    units: input.units?.length ? input.units : unitsForBooks(input.books),
    perDay: Math.max(1, Math.min(20, Math.floor(input.perDay))),
    start: input.start ?? dayKey(),
    manual: {},
    ...(input.hebrewMonthDays ? { hebrewMonthDays: input.hebrewMonthDays } : {}),
  };
  plansStore.set((all) => [...all, plan]);
  return plan;
}

/** שינוי הקצב של תוכנית קיימת */
export function setPlanPace(id: string, perDay: number): void {
  plansStore.set((all) => all.map((p) => (p.id === id ? { ...p, perDay: Math.max(1, Math.min(20, Math.floor(perDay))) } : p)));
}

/** פרקי הפרשה (כל פרק שהפרשה נוגעת בו) */
export function parashaUnits(p: { book: string; start: [number, number]; end: [number, number] }): string[] {
  const out: string[] = [];
  for (let c = p.start[0]; c <= p.end[0]; c++) out.push(`${p.book}.${c}`);
  return out;
}

export function deletePlan(id: string): void {
  plansStore.set((all) => all.filter((p) => p.id !== id));
}

export function toggleManual(id: string, urlRef: string): void {
  plansStore.set((all) =>
    all.map((p) => {
      if (p.id !== id) return p;
      const manual = { ...p.manual };
      if (manual[urlRef]) delete manual[urlRef];
      else manual[urlRef] = Date.now();
      return { ...p, manual };
    }),
  );
}

export function markPlanFinished(id: string): void {
  plansStore.set((all) => all.map((p) => (p.id === id && !p.finishedAt ? { ...p, finishedAt: Date.now() } : p)));
}

function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

export interface PlanProgress {
  done: Set<string>;
  doneCount: number;
  total: number;
  percent: number;
  /** כמה יחידות היו אמורות להיות גמורות עד סוף היום */
  expected: number;
  /** חיובי = מקדים, שלילי = מאחר */
  delta: number;
  /** היחידות להיום (כולל השלמת פיגורים, עד פי 2 מהמכסה) */
  today: string[];
  dayNumber: number;
  totalDays: number;
  /** תאריך סיום צפוי לפי המכסה היומית */
  eta: string;
  /** תאריך סיום צפוי לפי הקצב שלכם בפועל עד היום (null כשעוד לא נלמד כלום) */
  paceEta: string | null;
  /** יחידות ליום בפועל */
  pace: number;
  complete: boolean;
}

export function planProgress(plan: Plan, stats: StudyStats, today = dayKey()): PlanProgress {
  const done = new Set(plan.units.filter((u) => unitDone(u, plan, stats)));
  const total = plan.units.length;
  const skippedDays = (plan.skipped ?? []).filter((k) => k >= plan.start && k <= today).length;
  const dayNumber = Math.max(1, daysBetween(plan.start, today) + 1 - skippedDays);
  const totalDays = Math.ceil(total / plan.perDay);
  const expected = Math.min(total, dayNumber * plan.perDay);
  const remaining = plan.units.filter((u) => !done.has(u));
  const behind = Math.max(0, expected - done.size);
  const todayCount = Math.min(remaining.length, Math.max(plan.perDay, Math.min(behind, plan.perDay * 2)));
  const daysLeft = Math.ceil(remaining.length / plan.perDay);
  const [ty, tm, td] = today.split("-").map(Number);
  const eta = new Date(ty, tm - 1, td);
  eta.setDate(eta.getDate() + Math.max(0, daysLeft - 1));
  const pace = done.size / dayNumber;
  let paceEta: string | null = null;
  if (pace > 0 && remaining.length) {
    const p = new Date(ty, tm - 1, td);
    p.setDate(p.getDate() + Math.ceil(remaining.length / pace));
    paceEta = dayKey(p);
  }
  if (plan.hebrewMonthDays) {
    // מחזורית: "להיום" = הקבוצה של היום בחודש העברי; לא "מסתיימת" ואין פיגור
    const [yy, mm, dd] = today.split("-").map(Number);
    const h = hebrewDayOfMonth(new Date(yy, mm - 1, dd, 12));
    const todayUnits = h ? tehillimForHebrewDay(h.day, h.monthLength) : [];
    return {
      done,
      doneCount: done.size,
      total,
      percent: total ? Math.round((done.size / total) * 100) : 0,
      expected: done.size,
      delta: 0,
      today: todayUnits,
      dayNumber: h?.day ?? 1,
      totalDays: h?.monthLength ?? 30,
      eta: today,
      paceEta: null,
      pace: Math.round(pace * 10) / 10,
      complete: false,
    };
  }
  return {
    done,
    doneCount: done.size,
    total,
    percent: total ? Math.round((done.size / total) * 100) : 0,
    expected,
    delta: done.size - expected,
    today: remaining.slice(0, todayCount),
    dayNumber,
    totalDays,
    eta: dayKey(eta),
    paceEta,
    pace: Math.round(pace * 10) / 10,
    complete: total > 0 && remaining.length === 0,
  };
}

/** ספרים שהושלמו במלואם (כל הפרקים/העמודים) — לתעודות סיום */
export function completedBooks(stats: StudyStats): { book: Book; at: number }[] {
  const out: { book: Book; at: number }[] = [];
  for (const b of BOOKS) {
    const units = bookUnits(b);
    if (!units.length || !units.every((u) => stats.refs[u]?.completedAt)) continue;
    out.push({ book: b, at: Math.max(...units.map((u) => stats.refs[u]!.completedAt!)) });
  }
  return out.sort((a, b) => b.at - a.at);
}

/**
 * שניים מקרא ואחד תרגום: פרקי הפרשה מחולקים לששת ימי השבוע (ראשון–שישי), כדי לסיים לפני שבת.
 * מחזיר כמה פרקים ביום ואת היחידות.
 */
export function shnayimMikraPlan(p: { book: string; start: [number, number]; end: [number, number] }): { units: string[]; perDay: number } {
  const units = parashaUnits(p);
  return { units, perDay: Math.max(1, Math.ceil(units.length / 6)) };
}
