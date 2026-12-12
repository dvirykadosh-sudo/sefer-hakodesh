// "המשך מאיפה שעצרת" — שמירה מקומית בדפדפן (localStorage)
export interface LastPlace {
  urlRef: string;
  heRef: string;
  segment?: number;
  /** תחילת הקטע (לתצוגה מקדימה ב"המשך מאיפה שעצרת") */
  excerpt?: string;
  ts: number;
}

const LAST_KEY = "sefer:last";
const HISTORY_KEY = "sefer:history";

const DAYS_KEY = "sefer:days";

function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** רישום יום לימוד (לרצף הלימוד) */
export function markLearnedToday(): void {
  try {
    const days = new Set(loadDays());
    days.add(todayKey());
    localStorage.setItem(DAYS_KEY, JSON.stringify([...days].sort().slice(-400)));
  } catch {
    /* אחסון לא זמין */
  }
}

export function loadDays(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(DAYS_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const FREEZE_KEY = "sefer:streak-freezes";

/** ימים "מוקפאים" — יום שפספסתם ושמרתם בו על הרצף */
export function loadFreezes(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(FREEZE_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/**
 * אפשר להקפיא את אתמול כשלא למדתם בו, למדתם שלשום (יש רצף לשמור), ולא השתמשתם בהקפאה ב-7 הימים האחרונים.
 * מחזיר את היום להקפאה, או null.
 */
export function freezeCandidate(days: Set<string>, freezes: string[], now = new Date()): string | null {
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  const yk = todayKey(y);
  if (days.has(yk) || freezes.includes(yk)) return null;
  const before = new Date(y);
  before.setDate(before.getDate() - 1);
  if (!days.has(todayKey(before)) && !freezes.includes(todayKey(before))) return null;
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  if (freezes.some((f) => f >= todayKey(weekAgo))) return null;
  return yk;
}

export function freezeYesterday(): boolean {
  const k = freezeCandidate(new Set(loadDays()), loadFreezes());
  if (!k) return false;
  try {
    localStorage.setItem(FREEZE_KEY, JSON.stringify([...loadFreezes(), k].slice(-30)));
    return true;
  } catch {
    return false;
  }
}

/** רצף ימי לימוד עד היום (או עד אתמול, אם היום עוד לא למדו). ימים מוקפאים שומרים על הרצף (אבל לא נספרים בו). */
export function learningStreak(): { streak: number; learnedToday: boolean; week: boolean[] } {
  return streakOf(new Set(loadDays()), new Set(loadFreezes()));
}

export function streakOf(days: Set<string>, frozen: Set<string>, now = new Date()): { streak: number; learnedToday: boolean; week: boolean[] } {
  const d = new Date(now);
  const learnedToday = days.has(todayKey(d));
  if (!learnedToday) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (days.has(todayKey(d)) || frozen.has(todayKey(d))) {
    if (days.has(todayKey(d))) streak++;
    d.setDate(d.getDate() - 1);
  }
  const week: boolean[] = [];
  const w = new Date(now);
  w.setDate(w.getDate() - 6);
  for (let i = 0; i < 7; i++) {
    week.push(days.has(todayKey(w)));
    w.setDate(w.getDate() + 1);
  }
  return { streak, learnedToday, week };
}

export function saveLastPlace(place: Omit<LastPlace, "ts">): void {
  markLearnedToday();
  try {
    const entry: LastPlace = { ...place, ts: Date.now() };
    localStorage.setItem(LAST_KEY, JSON.stringify(entry));
    const history = loadHistory().filter((h) => h.urlRef !== place.urlRef);
    history.unshift(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
  } catch {
    /* אחסון לא זמין */
  }
}

export function loadLastPlace(): LastPlace | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as LastPlace;
    return typeof v?.urlRef === "string" ? v : null;
  } catch {
    return null;
  }
}

export function loadHistory(): LastPlace[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const v = raw ? (JSON.parse(raw) as LastPlace[]) : [];
    return Array.isArray(v) ? v.filter((x) => typeof x?.urlRef === "string") : [];
  } catch {
    return [];
  }
}

export function timeAgoHe(ts: number): string {
  const min = Math.round((Date.now() - ts) / 60000);
  if (min < 1) return "ממש עכשיו";
  if (min < 60) return min === 1 ? "לפני דקה" : min === 2 ? "לפני שתי דקות" : `לפני ${min} דקות`;
  const h = Math.round(min / 60);
  if (h < 24) return h === 1 ? "לפני שעה" : h === 2 ? "לפני שעתיים" : `לפני ${h} שעות`;
  const d = Math.round(h / 24);
  return d === 1 ? "אתמול" : d === 2 ? "לפני יומיים" : `לפני ${d} ימים`;
}

/** מחיקת היסטוריית המקומות האחרונים (לא נוגע ב"המשך מאיפה שעצרת") */
export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* אחסון חסום — אין מה למחוק */
  }
}
