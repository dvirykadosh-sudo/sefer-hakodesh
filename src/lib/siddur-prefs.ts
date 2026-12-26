"use client";

import { createLocalStore } from "./local-store";

export interface SiddurPrefs {
  scale: number;
  ins: boolean;
  /** all: הכול מוצג ומה שלא נאמר היום מעומעם; today: רק מה שנאמר היום */
  show: "all" | "today";
  speed: number;
  /** מרווח השורות */
  lead: number;
  bold: boolean;
  /** מסגרת עדינה סביב השם, וכוונה בלחיצה */
  name: boolean;
  /** אותיות ענבר על שחור */
  amber: boolean;
  /** כוונת השם (שילוב הוי״ה ואדנות) במחזור */
  kav: boolean;
  /** g: מזהה התפילה בסידור, או machzor/… למחזור; t: מתי */
  last: { g: string; p: string; he?: string; t?: number } | null;
  /** המקום שסומן ביד: מספר השורה בתפילה */
  stop?: { g: string; b: number; t: number } | null;
  favs: { g: string; p: string; he: string }[];
}
const base: SiddurPrefs = { scale: 1, ins: true, show: "all", speed: 3, lead: 1.95, bold: false, name: false, amber: false, kav: false, last: null, favs: [] };
export const siddurPrefs = createLocalStore<SiddurPrefs>("sefer:siddur", base, (raw) => ({ ...base, ...(raw && typeof raw === "object" ? (raw as Partial<SiddurPrefs>) : {}) }));
/** הכתובת של תפילה לפי המזהה השמור */
export const prayerHref = (g: string) => (g.startsWith("machzor/") ? `/${g}` : `/siddur/${g}`);
