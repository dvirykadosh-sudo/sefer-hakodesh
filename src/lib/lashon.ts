// כלי לשון טהורים (ללא דפדפן וללא רשת) — גימטריה, אתב״ש/אלב״ם, ספירות, תעתיק, תאריך עברי, ספירת העומר,
// ותיקון שגיאות כתיב בשמות ספרים. נבדקים ב-selftest.

import { BOOKS, sectionNounPlural, type Book } from "./catalog";
import { toHebrewNumeral } from "./refs";

const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת";
const FINAL_TO_BASE: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400];

/** אותיות עבריות בלבד (סופיות → רגילות), בלי ניקוד וטעמים */
export function hebrewLetters(text: string): string[] {
  return [...text.replace(/[֑-ׇ]/g, "")].map((c) => FINAL_TO_BASE[c] ?? c).filter((c) => LETTERS.includes(c));
}

export type GematriaMethod = "standard" | "small" | "ordinal";
export const GEMATRIA_LABELS: Record<GematriaMethod, string> = { standard: "מספר הכרחי", small: "מספר קטן", ordinal: "מספר סידורי" };

/** גימטריה: הכרחי (א=1…ת=400), קטן (בלי אפסים: י=1, ק=1), סידורי (א=1…ת=22). אותיות סופיות כרגילות. */
export function gematria(text: string, method: GematriaMethod = "standard"): number {
  return hebrewLetters(text).reduce((sum, c) => {
    const i = LETTERS.indexOf(c);
    if (method === "ordinal") return sum + i + 1;
    const v = VALUES[i];
    return sum + (method === "small" ? Number(String(v).replace(/0+$/, "")) : v);
  }, 0);
}

function mapLetters(text: string, pair: (i: number) => number): string {
  return [...text.replace(/[֑-ׇ]/g, "")]
    .map((c) => {
      const base = FINAL_TO_BASE[c] ?? c;
      const i = LETTERS.indexOf(base);
      return i < 0 ? c : LETTERS[pair(i)];
    })
    .join("");
}

/** אתב״ש: א↔ת, ב↔ש, ג↔ר… */
export function atbash(text: string): string {
  return mapLetters(text, (i) => 21 - i);
}

/** אלב״ם: א↔ל, ב↔מ … כ↔ת (שני חצאי האלפבית) */
export function albam(text: string): string {
  return mapLetters(text, (i) => (i < 11 ? i + 11 : i - 11));
}

/** ספירת מילים, אותיות (עבריות) ותווים — לטקסט רגיל */
export function textCounts(text: string): { words: number; letters: number; chars: number } {
  const clean = text.replace(/[֑-ׇ]/g, "");
  return { words: clean.split(/\s+/).filter((w) => /[א-תA-Za-z0-9]/.test(w)).length, letters: hebrewLetters(clean).length, chars: clean.replace(/\s/g, "").length };
}

// ---------------------------------------------------------------------------
// תעתיק לטיני (משוער, הגייה ישראלית)
// ---------------------------------------------------------------------------

const DAGESH = "ּ";
const CONS: Record<string, [soft: string, hard?: string]> = {
  א: [""], ב: ["v", "b"], ג: ["g"], ד: ["d"], ה: ["h"], ו: ["v"], ז: ["z"], ח: ["ch"], ט: ["t"], י: ["y"], כ: ["ch", "k"], ך: ["ch", "k"],
  ל: ["l"], מ: ["m"], ם: ["m"], נ: ["n"], ן: ["n"], ס: ["s"], ע: [""], פ: ["f", "p"], ף: ["f", "p"], צ: ["tz"], ץ: ["tz"], ק: ["k"], ר: ["r"], ת: ["t"],
};
const VOWELS: Record<string, string> = {
  "ַ": "a", "ָ": "a", "ֲ": "a", "ֳ": "o", "ֶ": "e", "ֵ": "e", "ֱ": "e", "ְ": "", "ִ": "i", "ֹ": "o", "ֺ": "o", "ֻ": "u",
};

/** תעתיק משוער של טקסט מנוקד לאותיות לטיניות. בלי ניקוד — עיצורים בלבד. */
export function transliterate(text: string): string {
  const out: string[] = [];
  for (const word of text.replace(/[֑-֯׀׃־]/g, (c) => (c === "־" ? " " : "")).split(/\s+/)) {
    // מפרקים לאות + סימנים
    const units: { c: string; marks: string }[] = [];
    for (const ch of word) {
      if (/[ְ-ׇ]/.test(ch) && units.length) units[units.length - 1].marks += ch;
      else units.push({ c: ch, marks: "" });
    }
    let w = "";
    units.forEach((u, i) => {
      const { c, marks } = u;
      if (c === "ש" || c === "שׁ") {
        w += marks.includes("ׂ") ? "s" : "sh";
      } else if (c === "ו" && marks.includes("ֹ")) {
        w += i === 0 ? "vo" : "o";
        return;
      } else if (c === "ו" && marks.includes(DAGESH) && ![...marks].some((m) => VOWELS[m] !== undefined)) {
        w += "u";
        return;
      } else if (c === "י" && !marks && i > 0 && /[ִֵֶ]/.test(units[i - 1].marks)) {
        return; // יו״ד נחה אחרי חיריק/צירה — אם קריאה
      } else if (CONS[c]) {
        const [soft, hard] = CONS[c];
        w += marks.includes(DAGESH) && hard ? hard : soft;
      } else if (!/[ְ-ׇ]/.test(c)) {
        w += c;
      }
      // שווא נח בסוף מילה ופתח גנובה
      for (const m of marks) if (VOWELS[m] !== undefined) w += m === "ְ" && i === 0 ? "e" : VOWELS[m];
    });
    if (w) out.push(w);
  }
  return out.join(" ");
}

// ---------------------------------------------------------------------------
// תאריך עברי וספירת העומר (לפי לוח Intl; היום העברי מתחלף בשקיעה — כאן לפי חצות)
// ---------------------------------------------------------------------------

export interface HebrewDateParts {
  day: number;
  /** שם החודש באנגלית כפי ש-Intl מחזיר: Tishri, Heshvan, Kislev, … Nisan, Iyar, Sivan */
  monthEn: string;
  monthHe: string;
  year: number;
  /** "כ״ו בכסלו תשפ״ז" */
  text: string;
}

export function hebrewDateParts(d: Date): HebrewDateParts | null {
  try {
    const en = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).formatToParts(
      new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12)),
    );
    const he = new Intl.DateTimeFormat("he-u-ca-hebrew", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12)));
    const day = Number(en.find((p) => p.type === "day")?.value);
    const monthEn = en.find((p) => p.type === "month")?.value ?? "";
    const year = Number(en.find((p) => p.type === "year")?.value ?? en.find((p) => (p.type as string) === "relatedYear")?.value);
    if (!day || !monthEn || !year) return null;
    const monthHe = he.replace(/^ב/, "");
    return { day, monthEn, monthHe, year, text: `${toHebrewNumeral(day)} ב${monthHe} ${toHebrewNumeral(year % 1000)}` };
  } catch {
    return null;
  }
}

/** יום ספירת העומר (1–49) לתאריך, או null מחוץ לימי הספירה. הספירה בלילה — כאן לפי היום שמתחיל בערב שלפניו. */
export function omerDay(d: Date): number | null {
  const p = hebrewDateParts(d);
  if (!p) return null;
  if (p.monthEn === "Nisan" && p.day >= 16) return p.day - 15;
  if (p.monthEn === "Iyar") return 15 + p.day;
  if (p.monthEn === "Sivan" && p.day <= 5) return 44 + p.day;
  return null;
}

const SEFIROT = ["חסד", "גבורה", "תפארת", "נצח", "הוד", "יסוד", "מלכות"];
const UNITS_HE = ["", "אחד", "שנים", "שלשה", "ארבעה", "חמשה", "ששה", "שבעה", "שמונה", "תשעה"];
const TENS_HE = ["", "עשרה", "עשרים", "שלשים", "ארבעים"];

/** נוסח הספירה: "היום שלשה ועשרים יום, שהם שלשה שבועות ושני ימים לעומר" */
export function omerText(n: number): string {
  if (n < 1 || n > 49) return "";
  const u = n % 10;
  const t = Math.floor(n / 10);
  let count: string;
  if (n === 1) count = "יום אחד";
  else if (n < 10) count = `${UNITS_HE[u]} ימים`;
  else if (n === 10) count = "עשרה ימים";
  else if (n < 20) count = `${n === 11 ? "אחד" : n === 12 ? "שנים" : UNITS_HE[u]} עשר יום`;
  else count = `${u ? `${UNITS_HE[u]} ו` : ""}${TENS_HE[t]} יום`;
  const weeks = Math.floor(n / 7);
  const days = n % 7;
  let tail = "";
  if (weeks) {
    const w = weeks === 1 ? "שבוע אחד" : `${["", "", "שני", "שלשה", "ארבעה", "חמשה", "ששה", "שבעה"][weeks]} שבועות`;
    const dd = days === 0 ? "" : days === 1 ? " ויום אחד" : ` ו${["", "", "שני", "שלשה", "ארבעה", "חמשה", "ששה"][days]} ימים`;
    tail = `, שהם ${w}${dd}`;
  }
  return `היום ${count}${tail} לעומר`;
}

/** הספירה הקבלית של היום: "חסד שבחסד" */
export function omerSefira(n: number): string {
  if (n < 1 || n > 49) return "";
  return `${SEFIROT[(n - 1) % 7]} שב${SEFIROT[Math.floor((n - 1) / 7)]}`;
}

// ---------------------------------------------------------------------------
// תיקון שגיאות כתיב בשמות ספרים
// ---------------------------------------------------------------------------

/** מרחק עריכה (לוונשטיין) */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

const plain = (s: string) => s.replace(/[֑-ׇ״"׳'`]/g, "").replace(/[ךםןףץ]/g, (c) => FINAL_TO_BASE[c]).replace(/\s+/g, " ").trim();

/** ספרים ששמם קרוב לשאילתה (שגיאת כתיב) — הקרובים ביותר קודם */
export function suggestBooks(query: string, limit = 3, books: Book[] = BOOKS): Book[] {
  const q = plain(query);
  if (q.length < 3) return [];
  const max = q.length <= 4 ? 1 : q.length <= 8 ? 2 : 3;
  const scored: { b: Book; d: number }[] = [];
  for (const b of books) {
    const names = [b.he, ...(b.aliases ?? [])].map(plain);
    const d = Math.min(...names.map((n) => editDistance(q, n)));
    if (d > 0 && d <= max) scored.push({ b, d });
  }
  scored.sort((x, y) => x.d - y.d || x.b.he.length - y.b.he.length);
  const seen = new Set<string>();
  return scored.filter((x) => !seen.has(x.b.he) && seen.add(x.b.he)).slice(0, limit).map((x) => x.b);
}

/** נתון קטלוגי על ספר: "50 פרקים", "63 דפים (126 עמודים)" */
export function bookFact(b: Book): string {
  if (b.corpus === "BAVLI" && b.firstDaf && b.lastDaf) {
    const first = Number(b.firstDaf.replace(/\D/g, ""));
    const last = Number(b.lastDaf.replace(/\D/g, ""));
    const amudim = (last - first + 1) * 2 - (b.firstDaf.endsWith("b") ? 1 : 0) - (b.lastDaf.endsWith("a") ? 1 : 0);
    return `מדף ${toHebrewNumeral(first)} עד דף ${toHebrewNumeral(last)} — ${amudim} עמודים`;
  }
  const n = (b.chapters ?? 0) - (b.skip?.length ?? 0);
  const noun = sectionNounPlural(b);
  return n === 1 && noun === "פרקים" ? "פרק אחד" : `${n} ${noun}`;
}
