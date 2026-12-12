// עזרים לדף המקורות: תבניות, ייצוא ל-Word, וספריית דפים שמורים. הפונקציות הטהורות נבדקות ב-selftest.

import type { SheetItem, SourceSheet } from "./reader";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type SheetTemplate = "lesson" | "drasha" | "family" | "questions";
export const SHEET_TEMPLATES: Record<SheetTemplate, { label: string; title: string; blocks: [string, string][] }> = {
  lesson: { label: "שיעור", title: "שיעור", blocks: [["פתיחה", "מה השאלה שנלמד היום?"], ["המקורות", ""], ["השיטות", ""], ["סיכום ומסקנה", ""]] },
  drasha: { label: "דרשה / דבר תורה", title: "דבר תורה", blocks: [["הפסוק", ""], ["הקושיה", ""], ["התירוץ והחידוש", ""], ["המסר", ""]] },
  family: { label: "לימוד משפחתי", title: "לימוד בשולחן השבת", blocks: [["סיפור קצר", ""], ["המקור", ""], ["שאלה לילדים", ""], ["שאלה למבוגרים", ""]] },
  questions: { label: "שאלות לדיון", title: "", blocks: [["שאלות לדיון", "1. \n2. \n3. "]] },
};

let seq = 0;
export function templateItems(t: SheetTemplate): SheetItem[] {
  return SHEET_TEMPLATES[t].blocks.map(([title, html]) => ({ id: `t${Date.now().toString(36)}${++seq}`, kind: "text" as const, title, html }));
}

/** HTML ש-Word פותח (.doc) — כותרת, מקורות ממוספרים, פירושים והערות */
export function sheetToWordHtml(sheet: SourceSheet, strip: (html: string) => string): string {
  let n = 0;
  const body = sheet.items
    .map((it) => {
      if (it.kind === "text") return `${it.title ? `<h2>${esc(it.title)}</h2>` : ""}${it.html ? `<p>${esc(it.html).replace(/\n/g, "<br>")}</p>` : ""}`;
      n++;
      const head = [it.title, it.heRef].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(" · ");
      return `<h3>${n}. ${esc(head)}</h3><blockquote>${esc(strip(it.html))}</blockquote>${it.note ? `<p><i>✎ ${esc(it.note)}</i></p>` : ""}`;
    })
    .join("");
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(sheet.title)}</title><style>body{direction:rtl;font-family:"David","Times New Roman",serif;font-size:14pt;line-height:1.7}h1{text-align:center}h2{color:#6b4a12}h3{margin-bottom:2pt}blockquote{border-right:3px solid #c9a24a;margin:0 0 8pt;padding-right:10px}</style></head><body dir="rtl"><h1>${esc(sheet.title || "דף מקורות")}</h1>${sheet.author ? `<p style="text-align:center">${esc(sheet.author)}</p>` : ""}${body}</body></html>`;
}

export interface SavedSheet {
  id: string;
  savedAt: number;
  sheet: SourceSheet;
}

// ---------------------------------------------------------------------------
// 12ו: מספור מקורות, גרסאות של הדף
// ---------------------------------------------------------------------------

const HE_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"];

/** תווית מספור למקור n (מ-1): 1/2/3, א/ב/ג (אחרי ת׳ — ת״א…), או ריק */
export function sourceNumberLabel(n: number, style: SourceSheet["numbering"] = "num"): string {
  if (style === "none") return "";
  if (style !== "he") return String(n);
  if (n <= HE_LETTERS.length) return HE_LETTERS[n - 1];
  return `${HE_LETTERS[HE_LETTERS.length - 1]}״${HE_LETTERS[(n - HE_LETTERS.length - 1) % HE_LETTERS.length]}`;
}

export interface SheetVersion {
  at: number;
  label: string;
  sheet: SourceSheet;
}

/** מוסיף גרסה לרשימה (חדשה ראשונה, עד max). אותה גרסה בדיוק כמו האחרונה — לא נשמרת פעמיים */
export function pushVersion(list: SheetVersion[], sheet: SourceSheet, label: string, now = Date.now(), max = 20): SheetVersion[] {
  if (list[0] && JSON.stringify(list[0].sheet) === JSON.stringify(sheet)) return list;
  return [{ at: now, label, sheet: structuredClone(sheet) }, ...list].slice(0, max);
}

/** תקציר שינויים בין שתי גרסאות (למסך הגרסאות) */
export function versionDiff(a: SourceSheet, b: SourceSheet): { added: number; removed: number; titleChanged: boolean } {
  const ia = new Set(a.items.map((i) => i.id));
  const ib = new Set(b.items.map((i) => i.id));
  return { added: [...ib].filter((x) => !ia.has(x)).length, removed: [...ia].filter((x) => !ib.has(x)).length, titleChanged: a.title !== b.title };
}

/** רק תמונת data מוטמעת (גם בדף ששותף בקישור) — לא כתובות חיצוניות ולא SVG */
export function safeSheetImage(src?: string): string | undefined {
  return src && /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src) && src.length < 1_500_000 ? src : undefined;
}
