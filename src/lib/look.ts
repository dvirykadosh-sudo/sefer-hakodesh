import { DEFAULT_SETTINGS, type ReaderSettings } from "./reader";

export type Look = Partial<ReaderSettings> & { theme?: "day" | "sepia" | "night" };
const NUM: Partial<Record<keyof ReaderSettings, [number, number]>> = { scale: [0.8, 1.8], leading: [1.6, 2.6], letterSpacing: [0, 0.12], commentScale: [0.8, 1.5], uiScale: [0.85, 1.3] };
const ONE: Partial<Record<keyof ReaderSettings, string[]>> = { font: ["serif", "sans", "noto", "david"], width: ["narrow", "normal", "wide"], gilt: ["gold", "silver", "copper", "tekhelet"], accent: ["blue", "olive", "wine", "plum", "sea"], uiFont: ["heebo", "serif", "system"], nikud: ["full", "no-teamim", "hard", "none"] };
const YES: (keyof ReaderSettings)[] = ["justify", "warm", "compact", "parchment", "minimal", "oled", "pocket", "bigTargets", "shortHome", "dyslexia", "dropCap"];
/** רק מראה: בלי הערות, קיצורים או כל דבר אישי */
export function packLook(s: ReaderSettings, theme: Look["theme"]): string {
  const o: Record<string, unknown> = { theme }, src = s as unknown as Record<string, unknown>, def = DEFAULT_SETTINGS as unknown as Record<string, unknown>;
  for (const k of [...Object.keys(NUM), ...Object.keys(ONE), ...YES]) if (src[k] !== undefined && src[k] !== def[k]) o[k] = src[k];
  return btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
/** קישור הוא קלט זר: רק מפתחות מוכרים וערכים בטווח */
export function readLook(code: string): Look | null {
  if (code.length > 1500) return null;
  try {
    const r = JSON.parse(atob(code.replace(/-/g, "+").replace(/_/g, "/"))) as Record<string, unknown>, o: Record<string, unknown> = {};
    if (!r || typeof r !== "object") return null;
    for (const [k, [a, b]] of Object.entries(NUM) as [string, [number, number]][]) if (Object.hasOwn(r, k) && typeof r[k] === "number" && (r[k] as number) >= a && (r[k] as number) <= b) o[k] = r[k];
    for (const [k, l] of Object.entries(ONE) as [string, string[]][]) if (Object.hasOwn(r, k) && l.includes(r[k] as string)) o[k] = r[k];
    for (const k of YES) if (Object.hasOwn(r, k) && typeof r[k] === "boolean") o[k] = r[k];
    if (["day", "sepia", "night"].includes(r.theme as string)) o.theme = r.theme;
    return Object.keys(o).length ? (o as Look) : null;
  } catch { return null; }
}
/** מה שהקישור לא מזכיר חוזר לברירת המחדל, כדי שהמראה יהיה זהה */
export const lookBase = (): Partial<ReaderSettings> => Object.fromEntries([...Object.keys(NUM), ...Object.keys(ONE), ...YES].map((k) => [k, (DEFAULT_SETTINGS as unknown as Record<string, unknown>)[k]])) as Partial<ReaderSettings>;
export const PRESETS: { id: string; t: string; d: string; s: Partial<ReaderSettings> }[] = [
  { id: "learn", t: "לומד", d: "טקסט מרווח, ניקוד מלא וסימון מה נקרא", s: { scale: 1.1, leading: 2, nikud: "full", width: "normal", readDots: true, gloss: true } },
  { id: "pray", t: "מתפלל", d: "אותיות גדולות, כפתורים גדולים ובלי תנועה", s: { scale: 1.35, leading: 2.1, nikud: "no-teamim", bigTargets: true, motion: false, celebrate: false, clickSound: false } },
  { id: "parent", t: "הורה", d: "דף בית קצר, הכול גדול וקל ללחיצה", s: { uiScale: 1.1, scale: 1.2, bigTargets: true, shortHome: true, simple: true, celebrate: true } },
  { id: "teacher", t: "מורה", d: "טקסט גדול להקרנה ומספרים לכל פסוק", s: { scale: 1.5, commentScale: 1.2, width: "wide", numbers: true, simple: false, toastLong: true } },
];
