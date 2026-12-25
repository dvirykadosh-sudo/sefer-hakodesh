// מראי מקום: גימטריה, המרה בין עברית לפורמט Sefaria, ונרמול כתובות URL.
import { BOOKS, type Book, type Corpus, findBook, isValidSection, parseAmud, bookUrlTitle, sectionNoun } from "./catalog";

const LETTER_VALUES: Record<string, number> = {
  א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9,
  י: 10, כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50, ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90,
  ק: 100, ר: 200, ש: 300, ת: 400,
};

const QUOTES = /["'׳״`]/g;

/** מספר עברי (גימטריה) -> מספר. מחזיר null אם אינו מספר תקין */
export function fromHebrewNumeral(input: string): number | null {
  const s = input.replace(QUOTES, "").trim();
  if (!s) return null;
  if (/^\d+$/.test(s)) return Number(s);
  let sum = 0;
  for (const ch of s) {
    const v = LETTER_VALUES[ch];
    if (!v) return null;
    sum += v;
  }
  return sum;
}

/** מספר -> אותיות עבריות (15 = ט״ו, 16 = ט״ז) */
export function toHebrewNumeral(n: number, withPunctuation = true): string {
  if (!Number.isFinite(n) || n <= 0) return String(n);
  let rest = Math.floor(n);
  let out = "";
  const hundreds: [number, string][] = [[400, "ת"], [300, "ש"], [200, "ר"], [100, "ק"]];
  while (rest >= 100) {
    for (const [v, l] of hundreds) {
      if (rest >= v) {
        out += l;
        rest -= v;
        break;
      }
    }
  }
  if (rest === 15) out += "טו";
  else if (rest === 16) out += "טז";
  else {
    const tens = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"];
    const ones = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
    out += tens[Math.floor(rest / 10)] + ones[rest % 10];
  }
  if (!withPunctuation) return out;
  return out.length === 1 ? `${out}׳` : `${out.slice(0, -1)}״${out.slice(-1)}`;
}

// ---------------------------------------------------------------------------
// כתובות URL
// ---------------------------------------------------------------------------

export interface ParsedUrlRef {
  /** כותרת Sefaria עם רווחים */
  title: string;
  book?: Book;
  /** הסימן הראשי: פרק ("1") או עמוד ("2a") */
  section: string;
  /** תת-מיקוד (פסוק / קטע / הלכה), אם צוין */
  focus: number[];
  /** כתובת בסיס ברמת פרק/עמוד, לדוגמה "Berakhot.2a" */
  base: string;
}

/** פענוח חלק של כתובת. קידוד שבור (%E0 לבד) נשאר כמו שהוא, במקום להפיל את הדף */
export function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** מראה מקום אמיתי קצר בהרבה מזה */
const MAX_REF = 300;

/**
 * מפרק כתובת בפורמט Sefaria: "Berakhot.2a", "Genesis.1.5", "Jerusalem_Talmud_Berakhot.1.2",
 * וגם "Berakhot 2a:5" / "Genesis 1:5". טווחים ("1.1-6.8") נחתכים לתחילתם.
 */
export function parseUrlRef(raw: string): ParsedUrlRef | null {
  let s = safeDecode(raw).trim();
  if (!s || s.length > MAX_REF) return null;
  s = s.split("-")[0];
  let title: string;
  let parts: string[];
  if (s.includes(".")) {
    const [t, ...rest] = s.split(".");
    title = t.replace(/_/g, " ").trim();
    parts = rest;
  } else {
    const m = /^(.*?)[ _]+(\d+[ab]?(?::\d+)*)$/.exec(s);
    if (!m) return null;
    title = m[1].replace(/_/g, " ").trim();
    parts = m[2].split(":");
  }
  parts = parts.flatMap((p) => p.split(":")).filter(Boolean);
  if (!title || parts.length === 0) return null;
  const book = findBook(title);
  if (book) title = book.en;
  let section = parts[0];
  if (book?.corpus === "BAVLI" && /^\d+$/.test(section)) section = `${section}a`;
  const focus = parts.slice(1).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  return { title, book, section, focus, base: `${title.replace(/ /g, "_")}.${section}` };
}

/** "Berakhot 2a" (כותרת Sefaria) -> "Berakhot.2a" */
export function sefariaRefToUrl(ref: string): string | null {
  return parseUrlRef(ref)?.base ?? null;
}

export function makeUrlRef(book: Book, section: string, focus?: number): string {
  return `${bookUrlTitle(book)}.${section}${focus ? `.${focus}` : ""}`;
}

export function studyHref(urlRef: string): string {
  return `/study/${encodeURIComponent(urlRef)}`;
}

/** תווית עברית לסימן: "ב׳ ע״א" / "פרק א׳" */
export function sectionLabelHe(book: Book | undefined, section: string): string {
  const amud = parseAmud(section);
  if (amud) return `${toHebrewNumeral(amud.daf)} ${amud.amud === "a" ? "ע״א" : "ע״ב"}`;
  const n = Number(section);
  if (!Number.isInteger(n)) return section;
  return book?.corpus === "TANAKH" ? toHebrewNumeral(n) : `${sectionNoun(book)} ${toHebrewNumeral(n)}`;
}

/** מראה מקום עברי מלא לכתובת */
export function heRefFromUrl(urlRef: string): string {
  const p = parseUrlRef(urlRef);
  if (!p) return urlRef;
  const prefix = p.book?.corpus === "YERUSHALMI" ? "ירושלמי " : p.book?.corpus === "MISHNAH" && p.book.en !== "Pirkei Avot" ? "משנה " : "";
  const name = p.book ? p.book.he : p.title;
  return `${prefix}${name} ${sectionLabelHe(p.book, p.section)}`;
}

// ---------------------------------------------------------------------------
// ניתוח מראה מקום בעברית
// ---------------------------------------------------------------------------

const CORPUS_PREFIXES: [RegExp, Corpus][] = [
  [/^(תלמוד ירושלמי|ירושלמי|ירו׳|ירו')\s+/, "YERUSHALMI"],
  [/^(תלמוד בבלי|בבלי)\s+/, "BAVLI"],
  [/^(משנה|משנת|מתני׳|מתניתין)\s+/, "MISHNAH"],
];

const NOISE_WORDS = new Set(["פרק", "דף", "פסוק", "הלכה", "משנה", "מסכת", "ספר", "עמוד", "סימן"]);

function normalizeHebrew(s: string): string {
  return s
    .replace(/[֑-ׇ]/g, "") // ניקוד וטעמים
    .replace(/[״"]/g, "״")
    .replace(/[׳']/g, "׳")
    .replace(/\s*[-–—]\s*(\S+)\s*$/, "\u0000$1") // טווח בסוף ("א-ג") נשמר
    .replace(/[,\-–—]/g, " ")
    .replace(/\s+/g, " ")
    .replace("\u0000", "-")
    .trim();
}

interface NameEntry {
  name: string;
  book: Book;
}

let NAME_INDEX: NameEntry[] | null = null;
function nameIndex(): NameEntry[] {
  if (NAME_INDEX) return NAME_INDEX;
  const entries: NameEntry[] = [];
  for (const b of BOOKS) {
    for (const n of [b.he, ...(b.aliases ?? [])]) entries.push({ name: normalizeHebrew(n), book: b });
    entries.push({ name: b.en.toLowerCase(), book: b });
    if (b.corpus === "MISHNAH" && b.en.startsWith("Mishnah ")) entries.push({ name: b.en.slice(8).toLowerCase(), book: b });
    if (b.corpus === "YERUSHALMI") entries.push({ name: b.en.replace("Jerusalem Talmud ", "Yerushalmi ").toLowerCase(), book: b });
  }
  // השם הארוך ביותר קודם ("שמואל א" לפני "שמואל"; "מעשר שני" לפני "מעשר")
  entries.sort((a, b) => b.name.length - a.name.length);
  NAME_INDEX = entries;
  return entries;
}

const CORPUS_PRIORITY: Corpus[] = ["TANAKH", "BAVLI", "MISHNAH", "YERUSHALMI", "HALAKHA", "MIDRASH", "TOSEFTA", "MACHSHAVA"];

export interface ResolvedRef {
  urlRef: string;
  heRef: string;
  book: Book;
  /** טווח פרקים ("בראשית א-ג"): הפרק האחרון. urlRef מצביע על תחילת הטווח */
  rangeEnd?: number;
}

/**
 * מנתח קלט חופשי כמו "ברכות ב עמוד א", "ברכות ב:", "שמות כ", "פרקי אבות א",
 * "משנה ברכות א ב", "ירושלמי ברכות פרק א", או "Berakhot 2a".
 */
export function parseHebrewRef(input: string): ResolvedRef | null {
  let s = normalizeHebrew(input);
  if (!s) return null;
  // קיצורים מקובלים: שו״ע / שו"ע -> שולחן ערוך
  s = s.replace(/^שו[״"']ע\s+/, "שולחן ערוך ");
  // חלקי השולחן ערוך בראשי תיבות, ומסכתות נוספות
  s = s
    .replace(/^(?:שולחן ערוך\s+)?או[״"']ח\s+/, "שולחן ערוך אורח חיים ")
    .replace(/^(?:שולחן ערוך\s+)?יו[״"']ד\s+/, "שולחן ערוך יורה דעה ")
    .replace(/^(?:שולחן ערוך\s+)?אה[״"']ע\s+/, "שולחן ערוך אבן העזר ")
    .replace(/^(?:שולחן ערוך\s+)?חו[״"']מ\s+/, "שולחן ערוך חושן משפט ")
    .replace(/^ר[״"']ה\s+/, "ראש השנה ")
    .replace(/^מו[״"']ק\s+/, "מועד קטן ")
    .replace(/^יו[״"']ט\s+/, "ביצה ");

  let corpus: Corpus | null = null;
  for (const [re, c] of CORPUS_PREFIXES) {
    // "משנה ברורה" הוא שם של ספר, לא מסכת במשנה
    if (re.test(s) && !/^משנה ברורה(\s|$)/.test(s)) {
      corpus = c;
      s = s.replace(re, "");
      break;
    }
  }
  s = s.replace(/^(מסכת|ספר)\s+/, "");
  const lower = s.toLowerCase();

  // התאמת שם הספר (הארוך ביותר), עם העדפת קורפוס
  const candidates = nameIndex().filter((e) => {
    if (!lower.startsWith(e.name)) return false;
    const next = lower.charAt(e.name.length);
    return next === "" || next === " " || next === "." || next === ":" || /\d/.test(next);
  });
  if (candidates.length === 0) return null;
  const longest = candidates[0].name.length;
  const same = candidates.filter((c) => c.name.length === longest);
  const order = corpus ? [corpus, ...CORPUS_PRIORITY.filter((c) => c !== corpus)] : CORPUS_PRIORITY;
  const ordered: NameEntry[] = [];
  for (const c of order) for (const e of same) if (e.book.corpus === c) ordered.push(e);
  // קורפוס מפורש ("ירושלמי X") שלא תאם בשם הארוך — חיפוש בשמות קצרים יותר
  if (corpus && !ordered.some((e) => e.book.corpus === corpus)) {
    const alt = candidates.find((c) => c.book.corpus === corpus);
    if (alt) ordered.unshift(alt);
  }
  for (const entry of ordered) {
    const r = resolveSections(entry.book, s.slice(entry.name.length).trim());
    if (r) {
      const urlRef = makeUrlRef(entry.book, r.section, r.focus);
      if (r.rangeEnd) return { urlRef, heRef: `${heRefFromUrl(urlRef)}–${toHebrewNumeral(r.rangeEnd)}`, book: entry.book, rangeEnd: r.rangeEnd };
      return { urlRef, heRef: heRefFromUrl(urlRef), book: entry.book };
    }
  }
  return null;
}

function resolveSections(book: Book, restInput: string): { section: string; focus?: number; rangeEnd?: number } | null {
  let rest = restInput.replace(/\s*[-–—]\s*/, "-");
  // טווח פרקים: "א-ג" (לא בבבלי)
  const range = /^(\S+)-(\S+)$/.exec(rest);
  if (range && book.corpus !== "BAVLI") {
    const a = fromHebrewNumeral(range[1]);
    const b = fromHebrewNumeral(range[2]);
    if (a && b && b > a && isValidSection(book, String(a)) && isValidSection(book, String(b))) return { section: String(a), rangeEnd: b };
  }
  rest = rest.replace(/-/g, " ");
  // "ב." = ע״א, "ב:" = ע״ב
  let amudFromPunct: "a" | "b" | null = null;
  const punct = /^(\S+?)([.:])(\s|$)/.exec(rest);
  if (book.corpus === "BAVLI" && punct) {
    amudFromPunct = punct[2] === "." ? "a" : "b";
    rest = rest.replace(/^(\S+?)[.:]/, "$1");
  }
  // "2a" בתוך הקלט
  const latin = /^(\d+)([ab])\b/i.exec(rest);
  const tokens = rest
    .split(/[\s:.]+/)
    .filter(Boolean)
    .filter((t) => !NOISE_WORDS.has(t));

  let section: string;
  let focus: number | undefined;

  if (book.corpus === "BAVLI") {
    let daf: number | null;
    let amud: "a" | "b" = amudFromPunct ?? "a";
    if (latin) {
      daf = Number(latin[1]);
      amud = latin[2].toLowerCase() as "a" | "b";
    } else {
      daf = tokens.length ? fromHebrewNumeral(tokens[0]) : Number((book.firstDaf ?? "2a").replace(/\D/g, ""));
      const amudTok = tokens[1]?.replace(QUOTES, "");
      if (amudTok === "א" || amudTok === "עא" || amudTok?.toLowerCase() === "a") amud = "a";
      else if (amudTok === "ב" || amudTok === "עב" || amudTok?.toLowerCase() === "b") amud = "b";
    }
    if (!daf) return null;
    section = `${daf}${amud}`;
    if (!isValidSection(book, section)) {
      if (amud === "b" && isValidSection(book, `${daf}a`)) section = `${daf}a`;
      else return null;
    }
  } else {
    const ch = tokens.length ? fromHebrewNumeral(tokens[0]) : 1;
    if (!ch) return null;
    section = String(ch);
    if (!isValidSection(book, section)) return null;
    if (tokens[1]) focus = fromHebrewNumeral(tokens[1]) ?? undefined;
  }

  return { section, focus };
}
/** חיפוש ספרים לפי שם (עברית/אנגלית) עבור תיבת החיפוש */
export function searchBooks(query: string, limit = 12): Book[] {
  const q = normalizeHebrew(query).toLowerCase();
  if (!q) return [];
  const seen = new Set<string>();
  const out: Book[] = [];
  const all = nameIndex();
  for (const pass of [(n: string) => n.startsWith(q), (n: string) => n.includes(q)]) {
    for (const e of all) {
      if (out.length >= limit) break;
      if (pass(e.name) && !seen.has(e.book.en)) {
        seen.add(e.book.en);
        out.push(e.book);
      }
    }
  }
  return out;
}

/**
 * "דף כא", "דף כ״א עמוד ב", "ד׳ ב:" — דף בלי שם מסכת (כל השאלה). מחזיר את הדף והעמוד;
 * מי שקורא משלים את המסכת של הדף היומי הנוכחי.
 */
export function bareDaf(q: string): { daf: number; amud: "a" | "b" | null } | null {
  const m = q
    .trim()
    .replace(/[?？]+$/, "")
    .match(/^(?:ה?דף|ד[׳'])\s+([א-ת"״׳']{1,5}?)\s*(?:(?:עמוד|עמ[׳']|ע["״]|ע[׳'])\s*([אב])[׳']?|([.:]))?$/);
  if (!m) return null;
  const daf = fromHebrewNumeral(m[1]);
  if (!daf || daf < 2 || daf > 180) return null;
  const amud = m[2] === "א" || m[3] === "." ? "a" : m[2] === "ב" || m[3] === ":" ? "b" : null;
  return { daf, amud };
}
