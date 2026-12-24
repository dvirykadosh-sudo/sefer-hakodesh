// ניתוח דקדוקי קצר למילה, מתוך מה שהמילון מחזיר (חלק דיבר, בניינים) ומאותיות השימוש שלפניה.
import type { WordEntry } from "./sefaria";

const POS: [RegExp, string][] = [
  [/^n-pr-m|^n\.pr\.m/i, "שם פרטי של איש"], [/^n-pr-f/i, "שם פרטי של אישה"], [/^n-pr-loc|^n\.pr\.loc/i, "שם מקום"], [/^n-pr/i, "שם פרטי"],
  [/^(n-m|m\.\s?n|n\.?\s?m)/i, "שם עצם, זכר"], [/^(n-f|f\.\s?n|n\.?\s?f)/i, "שם עצם, נקבה"], [/^n/i, "שם עצם"], [/^(v|tr\. v|intr\. v)/i, "פועל"],
  [/^a(dj)?(-|\.|$)/i, "תואר"], [/^adv/i, "תואר הפועל"], [/^prep/i, "מילת יחס"], [/^conj/i, "מילת חיבור"], [/^pron/i, "כינוי"], [/^interj/i, "מילת קריאה"],
];
const STEMS: Record<string, string> = { Qal: "קל", Niphal: "נפעל", Piel: "פיעל", Pual: "פועל", Hiphil: "הפעיל", Hophal: "הופעל", Hithpael: "התפעל", Peal: "פעל (ארמית)", Pael: "פעל (ארמית)", Aphel: "אפעל (ארמית)", Ithpael: "אתפעל (ארמית)" };
const PRE: Record<string, string> = { ו: "ו׳ החיבור או ההיפוך", ה: "ה׳ הידיעה או השאלה", ב: "ב׳ היחס", ל: "ל׳ היחס", כ: "כ׳ הדמיון", מ: "מ׳ היחס", ש: "ש׳ הזיקה" };
const bare = (s: string) => s.replace(/[^א-ת]/g, "");

export const posHe = (m?: string): string | null => (m && POS.find(([re]) => re.test(m.trim()))?.[1]) || null;

export interface Grammar { lemma: string; root: string | null; pos: string | null; stems: string[]; prefixes: string[] }

export function grammarOf(word: string, entries: WordEntry[]): Grammar | null {
  // מבין ערכי המילון: הערך שצורתו נמצאת במילה עצמה, והארוך שבהם
  const target = bare(word);
  const e = entries
    .filter((x) => posHe(x.morphology) && bare(x.headword).length > 1 && target.includes(bare(x.headword)))
    .sort((a, b) => bare(b.headword).length - bare(a.headword).length)[0];
  if (!e) return null;
  const pos = posHe(e.morphology);
  const lemma = bare(e.headword);
  const w = bare(word);
  const prefixes: string[] = [];
  // אותיות שימוש: רק מה שנשאר לפני צורת המילון
  const at = w.indexOf(lemma);
  if (at > 0 && at <= 3) for (const c of w.slice(0, at)) if (PRE[c]) prefixes.push(PRE[c]);
  const isVerb = /^(v|tr\. v|intr\. v)/i.test(e.morphology ?? "");
  return { lemma: e.headword, root: isVerb && lemma.length === 3 ? lemma.split("").join("־") : null, pos, stems: (e.stems ?? []).flatMap((s) => (STEMS[s] ? [STEMS[s]] : [])), prefixes };
}
