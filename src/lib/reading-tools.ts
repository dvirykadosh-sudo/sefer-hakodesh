// עזרי קריאה טהורים למסך הלימוד (12ו): קישוט הטקסט (פרשות פתוחות/סתומות, קרי וכתיב, סימני מבנה בגמרא,
// ראשי תיבות ומילים ארמיות בריחוף), מפת חום של הפירושים, גימטריה שווה, ראשי תיבות לאווטאר ועוד.
// הכול פועל על טקסט בלבד — תגיות ה-HTML נשמרות כפי שהן. נבדק ב-selftest.

import { gematria } from "./lashon";
import type { CommentatorGroup, CommentEntry } from "./sefaria";

const NIKUD = "[\\u0591-\\u05C7]*";
/** הסרת ניקוד וטעמים (בלי לגעת במקף) */
export const bareHebrew = (s: string) => s.replace(/[֑-ֽֿ-ׇ]/g, "");

/** ביטוי רגולרי שמתאים לביטוי גם כשהוא מנוקד/מוטעם (כל אות + סימני ניקוד אחריה) */
export function nikudTolerant(phrase: string): string {
  return [...bareHebrew(phrase)]
    .map((ch) => (ch === " " ? "\\s+" : ch === '"' || ch === "״" ? '["״]' : ch === "'" || ch === "׳" ? "['׳]" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + NIKUD))
    .join("");
}

/** מפעיל פונקציה רק על קטעי הטקסט שבין התגיות */
export function mapTextNodes(html: string, fn: (text: string) => string): string {
  return html
    .split(/(<[^>]+>)/)
    .map((part) => (part.startsWith("<") ? part : fn(part)))
    .join("");
}

// ---------------------------------------------------------------------------
// ראשי תיבות נפוצים ומילים ארמיות (מילון קטן ועריכתי)
// ---------------------------------------------------------------------------

export const ABBREVIATIONS: Record<string, string> = {
  'ת"ר': "תנו רבנן",
  'א"ר': "אמר רבי",
  'אר"י': "אמר רבי יוחנן / אמר רב יהודה",
  'ר"ל': "רוצה לומר / ריש לקיש",
  'כ"ש': "כל שכן",
  'ק"ו': "קל וחומר",
  'ג"ש': "גזירה שווה",
  'ש"מ': "שמע מינה",
  'ת"ש': "תא שמע",
  'א"נ': "אי נמי (או גם)",
  'א"ל': "אמר ליה / אמר לו",
  'א"כ': "אם כן",
  'אע"פ': "אף על פי",
  'אעפ"כ': "אף על פי כן",
  'ע"כ': "עד כאן / על כרחך",
  'ע"י': "על ידי",
  'ע"פ': "על פי",
  'ע"ש': "עיין שם",
  'עי"ש': "עיין שם",
  'וכו\'': "וכולי",
  'בד"ה': "בדיבור המתחיל",
  'ד"ה': "דיבור המתחיל",
  'מתני\'': "מתניתין (המשנה)",
  'גמ\'': "גמרא",
  'רש"י': "רבי שלמה יצחקי",
  'רמב"ם': "רבי משה בן מימון",
  'רמב"ן': "רבי משה בן נחמן",
  'ראב"ד': "רבי אברהם בן דוד",
  'רשב"א': "רבי שלמה בן אדרת",
  'ריטב"א': "רבי יום טוב אשבילי",
  'רא"ש': "רבינו אשר",
  'רי"ף': "רבי יצחק אלפסי",
  'שו"ע': "שולחן ערוך",
  'או"ח': "אורח חיים",
  'יו"ד': "יורה דעה",
  'אה"ע': "אבן העזר",
  'חו"מ': "חושן משפט",
  'הקב"ה': "הקדוש ברוך הוא",
  'ב"ה': "ברוך הוא / בית הלל",
  'ב"ש': "בית שמאי",
  'ת"ח': "תלמיד חכם",
  'ת"ק': "תנא קמא",
  'ר"מ': "רבי מאיר",
  'ר"י': "רבי יהודה / רבי יוסי / רבי יוחנן",
  'ר"ש': "רבי שמעון",
  'ר"א': "רבי אליעזר / רבי אלעזר",
  'ר"ע': "רבי עקיבא",
  'ר"ג': "רבן גמליאל",
  'רשב"ג': "רבן שמעון בן גמליאל",
  'ריב"ל': "רבי יהושע בן לוי",
  'דאורייתא': "מן התורה",
  'מ"מ': "מכל מקום",
  'מ"ט': "מאי טעמא (מה הטעם)",
  'מנה"מ': "מנא הני מילי (מניין הדברים)",
  'פי\'': "פירוש",
  'נ"ל': "נראה לי",
  'צ"ע': "צריך עיון",
  'צ"ל': "צריך לומר",
  'וי"ל': "ויש לומר",
  'וא"ת': "ואם תאמר",
  'א"ת': "אם תאמר",
  'ה"נ': "הכא נמי (כאן גם)",
  'ה"ק': "הכי קאמר (כך אומר)",
  'הנ"מ': "הני מילי (הדברים אמורים)",
  'ל"ש': "לא שנא (אין הבדל)",
  'מ"ד': "מאן דאמר (מי שאומר)",
  'בעה"ב': "בעל הבית",
  'ס"ד': "סלקא דעתך (עלה על דעתך)",
  'ס"ת': "ספר תורה",
  'ק"ש': "קריאת שמע",
  'שמ"ע': "שמונה עשרה",
  'י"ט': "יום טוב",
  'יוה"כ': "יום הכיפורים",
  'ר"ה': "ראש השנה / רשות הרבים",
  'רה"י': "רשות היחיד",
  'ע"ז': "עבודה זרה",
};

/** מילים ארמיות נפוצות בגמרא ופירושן (בלי ניקוד) */
export const ARAMAIC: Record<string, string> = {
  מאי: "מה",
  היכי: "איך",
  היכא: "איפה",
  הכא: "כאן",
  התם: "שם",
  איכא: "יש",
  ליכא: "אין",
  לית: "אין",
  איתא: "ישנו / נמצא",
  תיובתא: "קושיה שמפריכה את הדעה",
  קשיא: "קשה (קושיה)",
  מנלן: "מניין לנו",
  מנא: "מניין",
  תנן: "שנינו (במשנה)",
  תניא: "שנינו (בברייתא)",
  דתניא: "ששנינו בברייתא",
  השתא: "עכשיו",
  נמי: "גם",
  לאו: "לא",
  מידי: "דבר",
  אמאי: "למה",
  משום: "בגלל",
  הכי: "כך",
  קמא: "ראשון",
  בתרא: "אחרון",
  שפיר: "יפה, טוב",
  טעמא: "הטעם",
  פשיטא: "פשוט (ולמה צריך לומר)",
  מיתיבי: "מקשים (מברייתא)",
  לימא: "נאמר",
  אתמר: "נאמר (בבית המדרש)",
  גופא: "גוף הדבר",
  אדרבה: "להפך",
  הלכתא: "הלכה",
  בעי: "שואל / צריך",
  איהו: "הוא",
  איהי: "היא",
  אנן: "אנחנו",
  אינהו: "הם",
  האי: "זה",
  הני: "אלו",
  ביה: "בו",
  ליה: "לו",
  להו: "להם",
  מיניה: "ממנו",
  דילמא: "שמא",
  אלמא: "מכאן (מוכח)",
  איבעיא: "נשאלה שאלה",
  תיקו: "השאלה נשארת בתיקו (בלי הכרעה)",
  ותו: "ועוד",
  ברישא: "בהתחלה",
  סיפא: "הסוף (של המשנה)",
  רישא: "הראש (של המשנה)",
  מציעתא: "האמצע (של המשנה)",
  קתני: "שונה (במשנה)",
  קאי: "עומד / עוסק",
  קאמר: "אומר",
  אימא: "אמור / אמא",
  אימת: "מתי",
  מתקיף: "מקשה",
  ואיבעית: "ואם תרצה",
  כוליה: "כולו",
  עלמא: "עולם",
  מילתא: "דבר, עניין",
  לישנא: "לשון",
  הוה: "היה",
  הואי: "הייתה",
  אזל: "הלך",
  אתא: "בא",
  חזי: "ראה",
};

/** מפתח חיפוש: בלי ניקוד, מירכאות אחידות */
const abbrKey = (w: string) => bareHebrew(w).replace(/״/g, '"').replace(/׳/g, "'");

/** פירוש לראשי תיבות (אם מוכרים) */
export function expandAbbreviation(word: string): string | null {
  const k = abbrKey(word);
  if (ABBREVIATIONS[k]) return ABBREVIATIONS[k];
  const m = /^([ובדהלשכמ]{1,2})(.+)$/.exec(k);
  return m && ABBREVIATIONS[m[2]] ? ABBREVIATIONS[m[2]] : null;
}

/** פירוש מילה ארמית (גם עם ו׳/ד׳ החיבור) */
export function aramaicMeaning(word: string): string | null {
  const k = bareHebrew(word).replace(/[^א-ת]/g, "");
  if (k.length < 2) return null;
  if (ARAMAIC[k]) return ARAMAIC[k];
  // ו׳ החיבור / ד׳ השייכות לפני המילה
  const m = /^(וד|ו|ד)(.{3,})$/.exec(k);
  return m && ARAMAIC[m[2]] ? ARAMAIC[m[2]] : null;
}

const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** עוטף ראשי תיבות (ובגמרא — גם מילים ארמיות) ב-<abbr> עם הפירוש בריחוף */
export function glossify(html: string, opts: { aramaic: boolean }): string {
  return mapTextNodes(html, (t) =>
    t.replace(/[א-ת֑-ׇ]+(?:["״'׳][א-ת֑-ׇ]*)?/g, (w) => {
      const meaning = /["״'׳]/.test(w) ? expandAbbreviation(w) : opts.aramaic ? aramaicMeaning(w) : null;
      return meaning ? `<abbr class="gloss" title="${escAttr(meaning)}">${w}</abbr>` : w;
    }),
  );
}

/**
 * פענוח פירוש לגרסה קריאה: מסיר ניקוד, מרחיב ראשי תיבות (ד״ה → דיבור המתחיל),
 * ומתרגם מילים ארמיות למילון עברי. זהו תרגום מילוני-דטרמיניסטי (לא AI, לא תרגום חופשי),
 * המיועד בעיקר לפירוש רש״י. מחזיר טקסט רגיל (לא HTML); מחרוזת ריקה אם לא נמצא מה לפענח.
 */
export function decipherComment(html: string, opts: { aramaic: boolean }): string {
  const source = bareHebrew(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  if (!source) return "";
  // מבין כמה אפשרויות — הראשונה, בלי התוספת שבסוגריים
  const pick = (s: string) => s.split(" / ")[0].replace(/\s*\([^)]*\)/g, "").trim();
  let changed = false;
  const out = source.replace(/[א-ת]+(?:["״'׳][א-ת]*)?/g, (w) => {
    if (/["״'׳]/.test(w)) {
      const e = expandAbbreviation(w);
      if (e) { changed = true; return pick(e); }
      return w;
    }
    if (opts.aramaic) {
      const a = aramaicMeaning(w);
      if (a) { changed = true; return pick(a); }
    }
    return w;
  });
  return changed ? out : "";
}

// ---------------------------------------------------------------------------
// סימני מבנה בגמרא
// ---------------------------------------------------------------------------

export type TalmudMarkKind = "source" | "question" | "proof" | "objection" | "refutation" | "conclusion" | "halakha";
export const TALMUD_MARK_LABELS: Record<TalmudMarkKind, string> = {
  source: "מקור",
  question: "שאלה",
  proof: "ראיה",
  objection: "קושיה",
  refutation: "הפרכה",
  conclusion: "מסקנה",
  halakha: "הלכה",
};
const TALMUD_PHRASES: [string, TalmudMarkKind][] = [
  ["תנו רבנן", "source"],
  ['ת"ר', "source"],
  ["דתניא", "source"],
  ["תניא", "source"],
  ["תנן", "source"],
  ["תנא", "source"],
  ["איתמר", "source"],
  ["מנא הני מילי", "question"],
  ["מנלן", "question"],
  ["קשיא", "objection"],
  ["איבעיא להו", "question"],
  ["בעי מיניה", "question"],
  ["תא שמע", "proof"],
  ['ת"ש', "proof"],
  ["מיתיבי", "objection"],
  ["מתקיף לה", "objection"],
  ["ורמינהו", "objection"],
  ["תיובתא", "refutation"],
  ["שמע מינה", "conclusion"],
  ['ש"מ', "conclusion"],
  ["תיקו", "conclusion"],
  ["והלכתא", "halakha"],
  ["הלכתא", "halakha"],
];
const TALMUD_RE = new RegExp(`((?:^|[^א-ת\\u0591-\\u05C7])(?:[וכד][\\u0591-\\u05C7]*)?)(${TALMUD_PHRASES.map(([p]) => nikudTolerant(p)).join("|")})(?![א-ת])`, "g");

/** מסמן ביטויי מבנה ("תנו רבנן", "איבעיא להו", "תיובתא"…) בתגית קטנה */
export function markTalmudStructure(html: string): string {
  return mapTextNodes(html, (t) =>
    t.replace(TALMUD_RE, (_all, pre: string, phrase: string) => {
      const bare = abbrKey(phrase).replace(/\s+/g, " ");
      const kind = TALMUD_PHRASES.find(([p]) => abbrKey(p) === bare)?.[1] ?? "source";
      return `${pre}<span class="tmark" data-tmark="${TALMUD_MARK_LABELS[kind]}" data-kind="${kind}">${phrase}</span>`;
    }),
  );
}

// ---------------------------------------------------------------------------
// חכמים: תנאים ואמוראים
// ---------------------------------------------------------------------------

const SAGES_DATA = [
  { slug: "Rabbi Eliezer", names: ["רבי אליעזר", "ר' אליעזר"] },
  { slug: "Chakhamim", names: ["חכמים"] },
  { slug: "Rabban Gamliel", names: ["רבן גמליאל", "ר' גמליאל"] },
  { slug: "Rav Nachman", names: ["רב נחמן"] },
  { slug: "Rabbi Yosei", names: ["רבי יוסי", "ר' יוסי"] },
  { slug: "Rabbi Akiva", names: ["רבי עקיבא", "ר' עקיבא"] },
  { slug: "Rabbi Yochanan", names: ["רבי יוחנן", "ר' יוחנן"] },
  { slug: "Resh Lakish", names: ["ריש לקיש", "רבי שמעון בן לקיש"] },
  { slug: "Rabbi Yehuda", names: ["רבי יהודה", "ר' יהודה"] },
  { slug: "Rabbi Meir", names: ["רבי מאיר", "ר' מאיר"] },
  { slug: "Rabbi Shimon", names: ["רבי שמעון", "ר' שמעון"] },
  { slug: "Beit Shammai", names: ["בית שמאי"] },
  { slug: "Beit Hillel", names: ["בית הלל"] },
  { slug: "Rabbi Yehoshua", names: ["רבי יהושע", "ר' יהושע"] },
  { slug: "Rabbi Eleazar ben Azaryah", names: ["רבי אלעזר בן עזריה", "ר' אלעזר בן עזריה"] },
  { slug: "Rabbi Tarfon", names: ["רבי טרפון", "ר' טרפון"] },
  { slug: "Rabban Yochanan ben Zakkai", names: ["רבן יוחנן בן זכאי", "ר' יוחנן בן זכאי"] },
  { slug: "Abaye", names: ["אביי"] },
  { slug: "Rava", names: ["רבא"] },
  { slug: "Rav", names: ["רב"] },
  { slug: "Shmuel", names: ["שמואל"] },
];

const SAGE_RE = new RegExp(`((?:^|[^א-ת\\u0591-\\u05C7])(?:[וכדלמש][\\u0591-\\u05C7]*){0,2})(${SAGES_DATA.flatMap((s) => s.names.map(nikudTolerant)).join("|")})(?![א-ת\\u0591-\\u05C7])`, "g");

/** מדגיש שמות חכמים (תנאים ואמוראים) בטקסט. מדלג על שם שהוא חלק משם ארוך יותר ("רבי יהודה הנשיא") */
export function markSages(html: string): string {
  return mapTextNodes(html, (t) =>
    t.replace(SAGE_RE, (all, pre: string, name: string, offset: number) => {
      const bare = bareHebrew(name).replace(/\s+/g, " ");
      const before = bareHebrew(t.slice(0, offset) + pre);
      const after = bareHebrew(t.slice(offset + all.length));
      if (/^\s+(בן|בר|ברבי|הנשיא|איש)(?![א-ת])/.test(after)) return all;
      // "רב" לבדו הוא אמורא רק ליד "אמר" — אחרת הוא תואר של שם אחר או המילה "הרבה"
      if (bare === "רב" && !/(אמר|אמרי)\s+[ודכ]?$/.test(before) && !/^\s+אמר(?![א-ת])/.test(after)) return all;
      if (bare === "חכמים" && /תלמידי?\s+$/.test(before)) return all;
      const slug = SAGES_DATA.find((s) => s.names.some((n) => bareHebrew(n) === bare))?.slug;
      return `${pre}<span class="sage-link" data-sage="${slug}" role="button" tabindex="0">${name}</span>`;
    }),
  );
}

// ---------------------------------------------------------------------------
// תנ״ך: פרשות פתוחות/סתומות, קרי וכתיב
// ---------------------------------------------------------------------------

/** {פ} / {ס} → סימן פרשה חזותי; (כתיב) [קרי] → שני צבעים */
export function markTanakh(html: string): string {
  return mapTextNodes(html, (t) =>
    t
      .replace(/\{פ\}/g, '<span class="parasha-mark" data-kind="פתוחה" title="פרשה פתוחה">פ</span>')
      .replace(/\{ס\}/g, '<span class="parasha-mark" data-kind="סתומה" title="פרשה סתומה">ס</span>')
      .replace(/\(([^()[\]]{1,40})\)\s*\[([^()[\]]{1,40})\]/g, '<span class="ketiv" title="כתיב">$1</span> <span class="qere" title="קרי">$2</span>'),
  );
}

/** כל צמדי הקרי והכתיב בפרק */
export function qereKetivPairs(segments: { n: number; label: string; html: string }[]): { n: number; label: string; ketiv: string; qere: string }[] {
  const out: { n: number; label: string; ketiv: string; qere: string }[] = [];
  for (const s of segments) for (const m of s.html.matchAll(/\(([^()[\]]{1,40})\)\s*\[([^()[\]]{1,40})\]/g)) out.push({ n: s.n, label: s.label, ketiv: m[1], qere: m[2] });
  return out;
}

// ---------------------------------------------------------------------------
// מפת חום, קטעים חמים, גימטריה
// ---------------------------------------------------------------------------

/** רמת חום 0–4 לכל קטע לפי מספר הפירושים (יחסית לקטע העשיר ביותר) */
export function heatLevels(counts: Record<number, number>, total: number): number[] {
  const max = Math.max(0, ...Object.values(counts));
  return Array.from({ length: total }, (_, i) => {
    const c = counts[i + 1] ?? 0;
    return c === 0 || max === 0 ? 0 : Math.max(1, Math.ceil((c / max) * 4));
  });
}

/** הקטעים עם הכי הרבה פירושים (רק אם הם בולטים מעל הממוצע) */
export function hotSegments(counts: Record<number, number>, k = 3): number[] {
  const entries = Object.entries(counts).map(([n, c]) => [Number(n), c] as const).filter(([, c]) => c > 0);
  if (entries.length < 4) return [];
  const avg = entries.reduce((s, [, c]) => s + c, 0) / entries.length;
  return entries
    .filter(([, c]) => c >= avg * 1.5)
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, k)
    .map(([n]) => n);
}

/** מילים בפסוק שערך הגימטריה שלהן שווה, וערך הפסוק כולו */
export function equalGematria(text: string): { total: number; groups: { value: number; words: string[] }[] } {
  const words = bareHebrew(text)
    .replace(/[־]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/[^א-ת]/g, ""))
    .filter((w) => w.length > 1);
  const by = new Map<number, Set<string>>();
  for (const w of words) {
    const v = gematria(w);
    by.set(v, (by.get(v) ?? new Set()).add(w));
  }
  const groups = [...by].filter(([, s]) => s.size > 1).map(([value, s]) => ({ value, words: [...s] })).sort((a, b) => a.value - b.value);
  return { total: words.reduce((s, w) => s + gematria(w), 0), groups };
}

const STOP = new Set(["את", "אשר", "על", "אל", "כי", "לא", "כל", "גם", "או", "אם", "זה", "זו", "הוא", "היא", "הם", "של", "עם", "מן", "בין", "עד", "לו", "לה", "בו", "בה", "אמר", "ויאמר"]);
/** מילות התוכן של קטע (להדגשה בפירושים) */
export function contentWords(html: string, min = 3): string[] {
  const plain = bareHebrew(html.replace(/<[^>]+>/g, " ")).replace(/[־]/g, " ");
  const words = plain.split(/\s+/).map((w) => w.replace(/[^א-ת]/g, "")).filter((w) => w.length >= min && !STOP.has(w));
  return [...new Set(words)].slice(0, 40);
}

/** ראשי תיבות לאווטאר: "רש״י" → "רש״י"; "אבן עזרא" → "אע"; "רבנו בחיי" → "רב" */
export function avatarInitials(he: string): string {
  const clean = he.replace(/[֑-ׇ]/g, "").trim();
  if (/["״]/.test(clean) && clean.length <= 6) return clean.replace(/"/g, "״");
  const words = clean.split(/\s+/).filter((w) => w && !/^(רבי|רבנו|רבינו|ר'|הרב|בעל)$/.test(w));
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`;
  return (words[0] ?? clean).slice(0, 2) || "?";
}

/** טווח קטעים לבחירה מרובה (Shift+לחיצה) */
export function rangeBetween(a: number, b: number): number[] {
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
}

/** מקור קריאה רציף של מפרש אחד לאורך הפרק */
export function commentatorRun(commentary: Record<number, CommentatorGroup[]>, en: string): { n: number; comments: CommentEntry[] }[] {
  return Object.keys(commentary)
    .map(Number)
    .sort((a, b) => a - b)
    .map((n) => ({ n, comments: commentary[n].find((g) => g.en === en)?.comments ?? [] }))
    .filter((x) => x.comments.length > 0);
}

// ---------------------------------------------------------------------------
// אווירה: שעה ביום ועונה בלוח העברי
// ---------------------------------------------------------------------------

export type DayPart = "dawn" | "day" | "dusk" | "night";
export function dayPart(hour: number): DayPart {
  return hour >= 5 && hour < 8 ? "dawn" : hour >= 8 && hour < 17 ? "day" : hour >= 17 && hour < 20 ? "dusk" : "night";
}

export type Season = "yamim-noraim" | "sukkot" | "chanukah" | "pesach" | "bein-hametzarim" | "shavuot" | null;
export const SEASON_LABELS: Record<Exclude<Season, null>, string> = {
  "yamim-noraim": "ימים נוראים",
  sukkot: "סוכות",
  chanukah: "חנוכה",
  pesach: "פסח",
  "bein-hametzarim": "בין המצרים",
  shavuot: "שבועות",
};
/** עונה בלוח העברי לפי חודש ויום (Tishri…; Intl מחזיר Adar / Adar I / Adar II) */
export function seasonOf(monthEn: string, day: number): Season {
  if (monthEn === "Tishri") return day <= 10 ? "yamim-noraim" : day <= 23 ? "sukkot" : null;
  if (monthEn === "Elul" && day >= 1) return "yamim-noraim";
  if ((monthEn === "Kislev" && day >= 25) || (monthEn === "Tevet" && day <= 3)) return "chanukah";
  if (monthEn === "Nisan" && day >= 14 && day <= 22) return "pesach";
  if (monthEn === "Sivan" && day >= 1 && day <= 7) return "shavuot";
  if ((monthEn === "Tamuz" && day >= 17) || (monthEn === "Av" && day <= 9)) return "bein-hametzarim";
  return null;
}

// ---------------------------------------------------------------------------
// ציר זמן: חלון שנים לפי זום, סימוני שנים, ועץ: זום תחום
// ---------------------------------------------------------------------------

export const TIMELINE_MIN = -100;
export const TIMELINE_MAX = 2030;

/** חלון השנים שנראה בזום נתון סביב מרכז — לא חורג מגבולות הציר */
export function timelineWindow(center: number, zoom: number): { min: number; max: number } {
  const full = TIMELINE_MAX - TIMELINE_MIN;
  const span = full / Math.max(1, zoom);
  let min = center - span / 2;
  let max = center + span / 2;
  if (min < TIMELINE_MIN) (max += TIMELINE_MIN - min), (min = TIMELINE_MIN);
  if (max > TIMELINE_MAX) (min -= max - TIMELINE_MAX), (max = TIMELINE_MAX);
  return { min: Math.round(Math.max(TIMELINE_MIN, min)), max: Math.round(Math.min(TIMELINE_MAX, max)) };
}

/** 4–7 סימוני שנים "עגולים" בתוך החלון */
export function timelineMarks(min: number, max: number): number[] {
  const span = max - min;
  const step = [10, 25, 50, 100, 250, 500, 1000].find((s) => span / s <= 7) ?? 1000;
  const out: number[] = [];
  for (let y = Math.ceil(min / step) * step; y <= max; y += step) out.push(y);
  return out;
}

export function clampZoom(z: number, lo = 0.5, hi = 3): number {
  return Math.round(Math.min(hi, Math.max(lo, z)) * 100) / 100;
}

/** סיבובי "קרב" בין שתי השיטות הראשונות: מפרש אחד בכל סיבוב, לסירוגין, לפי סדר הופעתם */
export function battleRounds(d: { positions: { holders: { slug: string; nameHe: string; quote: string }[] }[] }): { side: number; slug: string; nameHe: string; quote: string }[] {
  const [a = { holders: [] }, b = { holders: [] }] = d.positions;
  const out: { side: number; slug: string; nameHe: string; quote: string }[] = [];
  for (let i = 0; i < Math.max(a.holders.length, b.holders.length); i++) {
    for (const [side, p] of [[0, a], [1, b]] as const) {
      const h = p.holders[i];
      if (h) out.push({ side, slug: h.slug, nameHe: h.nameHe, quote: h.quote });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// עורך המחלוקות: בדיקת ציטוטים חיה, תבניות, סידור שיטות
// ---------------------------------------------------------------------------

const lettersOnly = (s: string) => bareHebrew(s.replace(/<[^>]+>/g, " ")).replace(/[^א-תa-z0-9]/gi, "").replace(/[ךםןףץ]/g, (c) => ({ ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" })[c]!);

/** קטעי הציטוט שבתוך מירכאות (2 מילים ומעלה) — כמו בבדיקת השרת */
export function quoteFragmentsOf(quote: string): string[] {
  // כמו בבדיקת השרת: רק מירכאות רגילות (״ משמש בראשי תיבות)
  return [...quote.matchAll(/"([^"]+)"/g)]
    .flatMap((m) => m[1].split(/\.\.\.|…/))
    .map((f) => f.trim())
    .filter((f) => f.split(/\s+/).filter(Boolean).length >= 2);
}

/** בדיקה חיה בזמן הקלדה: כל קטע במירכאות מול טקסט המקור (אות באות, בלי ניקוד ופיסוק) */
export function liveQuoteCheck(quote: string, sources: string[]): { status: "none" | "ok" | "missing"; missing: string[]; checked: number } {
  const frags = quoteFragmentsOf(quote);
  if (!frags.length || !sources.some((s) => s.trim())) return { status: "none", missing: [], checked: frags.length };
  const hay = sources.map(lettersOnly).join("|");
  const missing = frags.filter((f) => !hay.includes(lettersOnly(f)));
  return { status: missing.length ? "missing" : "ok", missing, checked: frags.length };
}

/** מזיז פריט במערך (גרירה / חיצים) */
export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr;
  const out = [...arr];
  const [x] = out.splice(from, 1);
  out.splice(to, 0, x);
  return out;
}

export interface DisputeTemplate {
  id: string;
  label: string;
  positions: { label?: string; holders: string[] }[];
}

/** תבניות מוכנות לעורך: מחלוקות "קלאסיות" — ממלאות כותרות ומפרשים, את התוכן כותבים בעצמכם */
export const DISPUTE_TEMPLATES: DisputeTemplate[] = [
  { id: "two", label: "שתי שיטות (ריק)", positions: [{ holders: [""] }, { holders: [""] }] },
  { id: "three", label: "שלוש שיטות (ריק)", positions: [{ holders: [""] }, { holders: [""] }, { holders: [""] }] },
  { id: "rashi-tosafot", label: "רש״י מול תוספות", positions: [{ label: "שיטת רש״י", holders: ["Rashi"] }, { label: "שיטת התוספות", holders: ["Tosafot"] }] },
  { id: "rashi-ramban", label: "רש״י מול רמב״ן (חומש)", positions: [{ label: "שיטת רש״י", holders: ["Rashi"] }, { label: "שיטת הרמב״ן", holders: ["Ramban"] }] },
  { id: "rashi-ibn-ezra", label: "רש״י מול אבן עזרא", positions: [{ label: "שיטת רש״י", holders: ["Rashi"] }, { label: "שיטת אבן עזרא", holders: ["Ibn Ezra"] }] },
  { id: "shammai-hillel", label: "בית שמאי מול בית הלל", positions: [{ label: "בית שמאי", holders: ["Beit Shammai"] }, { label: "בית הלל", holders: ["Beit Hillel"] }] },
  { id: "sa-rema", label: "שולחן ערוך מול רמ״א", positions: [{ label: "דעת המחבר", holders: ["Shulchan Arukh"] }, { label: "דעת הרמ״א", holders: ["Rema"] }] },
  { id: "tanna-kamma", label: "תנא קמא מול חכמים", positions: [{ label: "תנא קמא", holders: [""] }, { label: "חכמים", holders: ["Chakhamim"] }] },
];

// ---------------------------------------------------------------------------
// חיפוש מתקדם בהערות: כמה מילים (וגם), "ביטוי מדויק", -מילה (בלי), ספר:שם — סבלני לניקוד ולאותיות סופיות
// ---------------------------------------------------------------------------

const noteNorm = (s: string) =>
  bareHebrew(s)
    .replace(/[ךםןףץ]/g, (c) => ({ ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" })[c]!)
    .replace(/["״׳'־-]/g, "")
    .toLowerCase();

export interface NoteQuery {
  all: string[];
  none: string[];
  book: string | null;
}

export function parseNoteQuery(q: string): NoteQuery {
  const out: NoteQuery = { all: [], none: [], book: null };
  const re = /(-?)(?:"([^"]+)"|״([^״]+)״|(\S+))/g;
  for (const m of q.matchAll(re)) {
    const neg = m[1] === "-";
    const raw = m[2] ?? m[3] ?? m[4] ?? "";
    const book = /^ספר:(.+)$/.exec(raw);
    if (book && !neg) {
      out.book = noteNorm(book[1]);
      continue;
    }
    const t = noteNorm(raw.trim());
    if (!t) continue;
    (neg ? out.none : out.all).push(t);
  }
  return out;
}

/** האם הערה (מראה מקום + קטע + הערה) מתאימה לשאילתה */
export function noteMatches(n: { heRef: string; excerpt: string; note?: string }, q: NoteQuery): boolean {
  const hay = noteNorm(`${n.heRef} ${n.excerpt} ${n.note ?? ""}`);
  if (q.book && !noteNorm(n.heRef).includes(q.book)) return false;
  return q.all.every((t) => hay.includes(t)) && !q.none.some((t) => hay.includes(t));
}

// ---------------------------------------------------------------------------
// חברותא / שיעור: "הרם יד" — תור בקשות רשות דיבור, מתוך הודעות החדר
// ---------------------------------------------------------------------------

export const HAND_UP = "✋ מבקש/ת רשות דיבור";
export const HAND_DOWN = "👇 הוריד/ה את היד";
/** "🎤 רשות הדיבור ל: שם" — נותנת רשות ומורידה את היד של אותו אדם */
export const grantText = (name: string) => `🎤 רשות הדיבור ל: ${name}`;

/** מי מרים יד עכשיו, לפי סדר ההרמה */
export function handQueue(messages: { name: string; text: string; at: number }[]): { name: string; at: number }[] {
  const up = new Map<string, number>();
  for (const m of [...messages].sort((a, b) => a.at - b.at)) {
    if (m.text === HAND_UP) up.set(m.name, m.at);
    else if (m.text === HAND_DOWN) up.delete(m.name);
    else {
      const g = /^🎤 רשות הדיבור ל: (.+)$/.exec(m.text);
      if (g) up.delete(g[1]);
    }
  }
  return [...up.entries()].map(([name, at]) => ({ name, at })).sort((a, b) => a.at - b.at);
}

// ---------------------------------------------------------------------------
// 12ז — עזרי קריאה נוספים (טהורים)
// ---------------------------------------------------------------------------

/** טעמי המקרא בצבע עדין: כל טעם נעטף ב-span (התגיות ASCII, ולכן בטוח לפעול על מחרוזת HTML) */
export function colorTeamim(html: string): string {
  return html.replace(/(<[^>]*>)|([\u0591-\u05AF\u05BD]+)/g, (m, tag: string | undefined, marks: string | undefined) => (tag || !marks ? m : `<span class="teamim">${marks}</span>`));
}

/** הניקוד עטוף בנפרד, כדי שיוצג בגוון רך. נקודות השי״ן והדגש נשארים עם האות */
export const softNikud = (html: string): string => html.replace(/(<[^>]*>)|([\u05B0-\u05BB\u05C7]+)/g, (m, tag: string | undefined, marks: string | undefined) => (tag || !marks ? m : `<span class="nk">${marks}</span>`));

/** מילים נפוצות שאינן "קשות" — בניקוד חלקי הניקוד שלהן מוסר */
const EASY_WORDS = new Set(
  "את אל על עם כי לא אם כל מן מי מה הוא היא הם הן זה זו זאת אשר גם או אך כן לו לה להם לי לך לנו בו בה בם בי בך אני אתה אנו אתם הנה ויהי ויאמר ואת ואל אבל אלא אין יש הא הני דא דהוי ליה לה מאי היכי כיון אמר אמרי תנן תניא אלא והא ומי ורבי רבי רב רבא אביי".split(" "),
);

/** ניקוד חלקי: ניקוד רק במילים ארוכות/נדירות; מילים קצרות ונפוצות — בלי ניקוד */
export function partialNikud(html: string): string {
  const strip = (w: string) => w.replace(/[֑-ֽֿ-ׇ]/g, "");
  return html.replace(/(<[^>]*>)|([א-ת][א-ת֑-ׇ]*)/g, (m, tag: string | undefined, word: string | undefined) => {
    if (tag || !word) return m;
    const plain = strip(word);
    return plain.length <= 3 || EASY_WORDS.has(plain) ? plain : word;
  });
}

/** שפת פירוש: ארמית או עברית (לפי סימנים ארמיים נפוצים) */
const ARAMAIC_MARKERS = /(?:^|[\s,.;:])(?:דהוה|דאמר|דקאמר|הכא|הכי|הא\b|הני|מאי|היכי|אמאי|קסבר|קא\b|ליה|להו|בעי|תנן|תניא|וכו|אלא\s+מעתה|מנא\s+הני|איכא|לאו|דלא|דהא|דאי|ואי\s+בעית)/gu;
export function commentLang(html: string): "aramaic" | "hebrew" {
  const text = html.replace(/<[^>]*>/g, " ").replace(/[֑-ׇ]/g, "");
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words < 6) return "hebrew";
  const hits = (text.match(ARAMAIC_MARKERS) ?? []).length;
  return hits / words >= 0.04 ? "aramaic" : "hebrew";
}

/** רשימת בחירת מפרשים לתצוגה רציפה: ריק = כולם */
export function pickedGroups<T extends { en: string }>(groups: T[], picked: string[] | undefined): T[] {
  if (!picked || !picked.length) return groups;
  const set = new Set(picked);
  return groups.filter((g) => set.has(g.en));
}

/** בחירת מפרשי צורת הדף: העדפה אישית אם היא קיימת בדף, אחרת ברירת המחדל */
export function resolveDafSides(names: string[], pick: { inner?: string; outer?: string } | undefined, defaults: { inner: string | null; outer: string | null }): { inner: string | null; outer: string | null } {
  const ok = (n?: string) => (n && names.includes(n) ? n : null);
  const inner = ok(pick?.inner) ?? defaults.inner;
  let outer = ok(pick?.outer) ?? defaults.outer;
  if (outer === inner) outer = names.find((n) => n !== inner) ?? null;
  return { inner, outer };
}

/** האם החלקה אופקית ארוכה מספיק כדי לעבור פרק (ולא רק קטע) */
export function isLongSwipe(dx: number, viewportWidth: number): boolean {
  return Math.abs(dx) >= Math.max(220, viewportWidth * 0.55);
}

/** קפיצה מהירה ל"כא:" / "ב." / "קכ" — דף ועמוד לפי גימטריה; מחזיר מראה מקום בלי שם הספר, או null */
export function quickDafJump(input: string, fromHebrewNumeral: (s: string) => number | null): { daf: number; amud: "a" | "b" } | null {
  const m = /^\s*([א-ת"״׳']{1,5})\s*([.:׃])?\s*$/.exec(input);
  if (!m) return null;
  const n = fromHebrewNumeral(m[1].replace(/["״׳']/g, ""));
  if (!n || n < 2 || n > 400) return null;
  return { daf: n, amud: m[2] === ":" || m[2] === "׃" ? "b" : "a" };
}

/** האם עכשיו שבת (קירוב: שישי מ-16:00 עד מוצאי שבת 20:00, לפי שעון המכשיר) */
export function isShabbatNow(d: Date): boolean {
  const day = d.getDay();
  const h = d.getHours();
  return (day === 5 && h >= 16) || (day === 6 && h < 20);
}
