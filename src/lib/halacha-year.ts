import "server-only";
import data from "@/data/halacha-year.json";
/** הספר "הלכה יומית לשנת תשפ״ז": הלכה, מקור וביאור לכל יום. הציטוטים נחתכו מ-Sefaria ולא מוקלדים: לא לערוך ביד */
export interface HalachaDay { d: number; date: string; title: string; items: [head: string, quote: string, source: string, text: string][]; avot: [text: string, source: string]; avb: string; hil: string[] }
export interface HalachaMonth { id: string; he: string; days: HalachaDay[] }
export const YEAR = data.year;
export const MONTHS = (data.months as unknown as HalachaMonth[]).map((m) => ({ ...m, he: m.he.replace("'", "׳") }));
export const monthOf = (id: string) => MONTHS.find((m) => m.id === id) ?? null;
/** היום בספר לפי תאריך לועזי (YYYY-MM-DD), או null מחוץ לשנה */
export function dayOf(iso: string): { m: (typeof MONTHS)[number]; x: HalachaDay } | null {
  for (const m of MONTHS) { const x = m.days.find((d) => d.date === iso); if (x) return { m, x }; }
  return null;
}
