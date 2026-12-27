// "שאל" — תשובות לשאלה חופשית בלי AI: מזהים בשאלה מראה מקום, מפרשים, נושא או מילה,
// ומרכיבים תשובה מובנית ממקורות בלבד (Sefaria + מפת המחלוקות). אין כאן ניסוח של מכונה —
// כל משפט בתשובה הוא ציטוט, סיכום עריכתי שמור במסד, או נתון מ-Sefaria, עם קישור למקור.

import { countOf } from "@/lib/count";
import { knownCommentators, topicForCommentator, ERA_LABELS, type Era } from "./commentators";
import { bareDaf, fromHebrewNumeral, heRefFromUrl, parseHebrewRef, parseUrlRef, studyHref, toHebrewNumeral } from "./refs";
import { parseDateExpr, randomUnit } from "./extras";
import { englishToHebrew } from "./ask-english";
import { fetchTexts, getAuthor, getDailyLearning, getNameInfo, getRawText, getChapterCommentary, getSegmentCommentary, getTopic, lookupWord, buildSegments, sefariaRefToStudyRef, type WordEntry, type TopicInfo } from "./sefaria";
import { searchLibrary, type SearchHit } from "./search";
import { bookFact, gematria, GEMATRIA_LABELS, hebrewDateParts, omerDay, omerSefira, omerText, suggestBooks, type GematriaMethod } from "./lashon";
import { glossaryExact, GLOSS_KIND_LABELS } from "../data/glossary";
import { CORPUS_LABELS, bookUrlTitle, findBook, type Book, type Corpus } from "./catalog";
import { bookAuthor } from "../data/authors";
import { CITIES, DAY_TIME_LABELS, dayTimes, fmtTime, nextFriday, shabbatTimes } from "./zmanim";
import { findParasha, parashaRange } from "../data/parashot";
import { findHoliday } from "../data/holidays";
import type { DisputeDTO } from "./disputes";
import { sanitizeHtml } from "./text-utils";

// ---------------------------------------------------------------------------
// ניתוח השאלה (טהור — נבדק ב-selftest)
// ---------------------------------------------------------------------------

/** נרמול לצורך התאמה: בלי ניקוד, בלי גרשיים (רש״י = רשי), אותיות סופיות רגילות */
export function askNorm(s: string): string {
  return s
    .replace(/[֑-ׇ]/g, "")
    .replace(/[״"׳'`]/g, "")
    .replace(/[ךםןףץ]/g, (c) => ({ ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" })[c]!)
    .replace(/[?!,;()[\]{}–—־]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** מילות שאלה וקישור — לא נושאות תוכן */
const STOP = new Set(
  [
    "מה", "מהו", "מהי", "מהם", "מהן", "מי", "מיהו", "מיהי", "איפה", "היכן", "איה", "למה", "מדוע", "מפני", "איך", "כיצד", "האם", "אם", "מתי", "כמה",
    "על", "את", "של", "עם", "אל", "לפי", "בין", "גם", "או", "זה", "זו", "זאת", "הוא", "היא", "הם", "יש", "אין", "כל", "כן", "לא", "אני", "רוצה", "לדעת",
    "אומר", "אומרים", "אומרת", "סובר", "סוברים", "פירש", "פירשו", "מפרש", "מפרשים", "פירוש", "דעת", "שיטת", "דעתו", "שיטתו", "כותב", "כתב", "לומד", "לומדים",
    "תסביר", "הסבר", "הסבירו", "ספר", "ספרו", "תספר", "לי", "תראה", "הראה", "תן", "תביא", "הבא", "מקור", "מקורות", "המקור",
    "בבקשה", "נא", "היה", "היתה", "הייתה", "היו", "נקרא", "נקראת", "פירושה של", "ללמוד", "לומדת", "הדין", "דין", "הלכה", "מושג", "המושג", "המילה", "מילה", "פשט", "הפשט", "פירושו", "פירושה", "הכוונה", "כוונת",
    "חולקים", "חולק", "נחלקו", "נחלקים", "מחלוקת", "המחלוקת", "מחלוקות", "ביניהם", "לבין", "וגם", "עוד", "בעניין", "בענין", "לגבי",
  ].map(askNorm),
);
const DISPUTE_WORDS = /(^| )(מחלוקת|המחלוקת|מחלוקות|חולקים|חולק|נחלקו|נחלקים|ביניהם)( |$)/;

export interface CommentatorMention {
  en: string;
  he: string;
  era: Era;
}

/** כינויים נפוצים שאינם שם המפרש כפי שהוא ב-Sefaria */
const ALIASES: Record<string, string[]> = {
  Rashi: ["רשי", "רבנו שלמה", "רבינו שלמה"],
  Tosafot: ["תוספות", "תוס", "התוספות", "בעלי התוספות"],
  Rambam: ["רמבם", "הרמבם", "רבנו משה בן מימון", "מורה נבוכים"],
  Ramban: ["רמבן", "הרמבן", "נחמנידס"],
  "Ibn Ezra": ["אבן עזרא", "ראבע", "הראבע"],
  Rashbam: ["רשבם", "הרשבם"],
  Rashba: ["רשבא", "הרשבא"],
  Ritva: ["ריטבא", "הריטבא"],
  Ran: ["רן", "הרן"],
  Radak: ["רדק", "הרדק"],
  Sforno: ["ספורנו"],
  Onkelos: ["אונקלוס", "תרגום אונקלוס"],
  Bartenura: ["ברטנורא", "ברטנורה", "רב עובדיה מברטנורא"],
  "Hasagot HaRa'avad": ["ראבד", "הראבד", "השגות הראבד"],
  "Rabbeinu Chananel": ["רבנו חננאל", "רבינו חננאל", "רח"],
  "Rabbeinu Yonah": ["רבנו יונה", "רבינו יונה"],
  "Mishnah Berurah": ["משנה ברורה", "המשנה ברורה"],
  "Kessef Mishneh": ["כסף משנה", "הכסף משנה"],
  "Magen Avraham": ["מגן אברהם", "המגן אברהם"],
  "Turei Zahav": ["טז", "הטז", "טורי זהב"],
  "Siftei Kohen": ["שך", "השך", "שפתי כהן"],
  Maharsha: ["מהרשא", "המהרשא"],
  Rif: ["ריף", "הריף", "האלפסי"],
  Ralbag: ["רלבג", "הרלבג"],
  Abarbanel: ["אברבנל", "האברבנאל", "האברבנל"],
  Malbim: ["מלבים", "המלבים"],
  Rashash: ["רשש", "הרשש"],
  Meiri: ["המאירי"],
  Chizkuni: ["החזקוני"],
  "Or HaChaim": ["האור החיים", "אוהח"],
  "Kli Yakar": ["הכלי יקר"],
  "Tosafot Yom Tov": ["תויט", "התויט"],
  "Penei Yehoshua": ["הפני יהושע"],
  "Siftei Chakhamim": ["השפתי חכמים"],
};

let NAME_TABLE: { words: string[]; c: CommentatorMention }[] | null = null;
function nameTable() {
  if (NAME_TABLE) return NAME_TABLE;
  const out: { words: string[]; c: CommentatorMention }[] = [];
  for (const k of knownCommentators()) {
    if (k.era === "OTHER") continue;
    const c = { en: k.en, he: k.he, era: k.era };
    const names = new Set([askNorm(k.he), ...(ALIASES[k.en] ?? []).map(askNorm)]);
    for (const n of names) if (n.length >= 2) out.push({ words: n.split(" "), c });
  }
  // שם ארוך קודם ("רבנו חננאל" לפני "רן")
  out.sort((a, b) => b.words.join(" ").length - a.words.join(" ").length);
  NAME_TABLE = out;
  return out;
}

/** מילה תואמת לשם, גם עם אותיות שימוש בתחילתה: "לרשי", "והרמבן", "שהתוספות" */
function wordMatches(token: string, name: string): boolean {
  if (token === name) return true;
  const m = /^([ובלשכמה]{1,3})(.+)$/.exec(token);
  return !!m && (m[2] === name || m[2] === name.replace(/^ה/, ""));
}

export interface ParsedQuestion {
  /** המילים המקוריות */
  tokens: string[];
  norm: string[];
  commentators: CommentatorMention[];
  /** אינדקסים של מילים שנצרכו (שמות מפרשים) */
  used: Set<number>;
  wantsDispute: boolean;
}

export function parseQuestion(q: string): ParsedQuestion {
  const tokens = q.replace(/[?!]/g, " ").split(/\s+/).filter(Boolean).slice(0, 40);
  const norm = tokens.map(askNorm);
  const used = new Set<number>();
  const commentators: CommentatorMention[] = [];
  for (const { words, c } of nameTable()) {
    for (let i = 0; i + words.length <= norm.length; i++) {
      if ([...Array(words.length).keys()].some((k) => used.has(i + k))) continue;
      const ok = words.every((w, k) => (k === 0 ? wordMatches(norm[i], w) : norm[i + k] === w));
      if (!ok) continue;
      // "משנה ברורה א" בסוף השאלה — הספר עצמו, לא המפרש
      if (c.en === "Mishnah Berurah" && i + words.length === norm.length - 1 && looksLikeSection(tokens[norm.length - 1])) continue;
      words.forEach((_, k) => used.add(i + k));
      if (!commentators.some((x) => x.en === c.en)) commentators.push(c);
    }
  }
  return { tokens, norm, commentators, used, wantsDispute: DISPUTE_WORDS.test(norm.join(" ")) };
}

/** מילות התוכן שנשארו אחרי הסרת שמות מפרשים ומילות שאלה */
export function contentTokens(p: ParsedQuestion, extraUsed: Set<number> = new Set()): string[] {
  return p.tokens.filter((_, i) => !p.used.has(i) && !extraUsed.has(i) && !STOP.has(p.norm[i]) && p.norm[i].length > 0);
}

function looksLikeSection(tok: string): boolean {
  const t = tok.replace(/[.:]$/, "");
  // פרק:פסוק — "א:ג", "1:3", "כ״ב:ד"
  const pair = /^([^:.\s]+)[:.]([^:.\s]+)$/.exec(t);
  if (pair) return [pair[1], pair[2]].every((x) => /^\d+$/.test(x) || (fromHebrewNumeral(x) ?? 0) > 0);
  if (/^\d+[ab]?$/i.test(t)) return true;
  if (/^(עמוד|דף|פרק|פסוק|הלכה|סימן|משנה|ע״א|ע״ב|עא|עב)$/.test(t.replace(/["']/g, ""))) return true;
  const n = fromHebrewNumeral(t);
  return n !== null && n > 0 && n < 400 && t.replace(/["'׳״]/g, "").length <= 3;
}

/** שאלות על הלימוד היומי / מקום אקראי — מזוהות לפני הניתוח הרגיל */
export type SpecialIntent = { kind: "daily"; titleEn: string; label: string } | { kind: "random" };

const DAILY_PHRASES: [RegExp, string, string][] = [
  [/(^| )(ה)?דפ (ה)?יומי( |$)/, "Daf Yomi", "הדף היומי"],
  [/(^| )פרשת (ה)?שבוע( |$)|(^| )(ה)?פרשה של השבוע/, "Parashat Hashavua", "פרשת השבוע"],
  [/(^| )(ה)?רמבמ (ה)?יומי( |$)/, "Daily Rambam", "רמב״ם יומי"],
  [/(^| )(ה)?משנה (ה)?יומית( |$)/, "Daily Mishnah", "משנה יומית"],
  [/(^| )(ה)?הלכה (ה)?יומית( |$)/, "Halakhah Yomit", "הלכה יומית"],
  [/(^| )(ה)?ירושלמי (ה)?יומי( |$)/, "Yerushalmi Yomi", "ירושלמי יומי"],
];

/** שאלות שהתשובה עליהן היא חישוב מקומי: גימטריה, תאריך עברי, ספירת העומר, כמה פרקים בספר */
export type ToolIntent = { kind: "gematria"; text: string } | { kind: "date" } | { kind: "omer" } | { kind: "count"; book: string } | { kind: "shabbat" } | { kind: "daytimes" };

export function toolIntent(q: string): ToolIntent | null {
  const t = q.trim().replace(/[?？!]+$/, "");
  const g = /^(?:מה\s+(?:ה)?)?(?:ה)?גימטרי(?:י)?ה\s+(?:של\s+)?(.+)$/.exec(t) ?? /^(.+?)\s+בגימטרי(?:י)?ה$/.exec(t);
  if (g && /[א-ת]/.test(g[1])) return { kind: "gematria", text: g[1].replace(/^["״“”']|["״“”']$/g, "").trim() };
  const n = askNorm(t);
  if (/(^| )(ספירת (ה)?עומר|כמה (ל|ב)עומר|היום לעומר)( |$)/.test(n)) return { kind: "omer" };
  if (/(^| )(זמני (ה)?שבת|הדלקת (ה)?נרות|כניסת (ה)?שבת|צאת (ה)?שבת|יציאת (ה)?שבת|מתי (נכנסת|יוצאת) (ה)?שבת)( |$)/.test(n)) return { kind: "shabbat" };
  if (/(^| )(זמני (ה)?יומ|זמני היומ|סופ זמנ (קריאת שמע|קש|תפילה|שמע)|מתי (הנצ|הנצ החמה|הזריחה|השקיעה|חצות היומ|עלות השחר)|עלות השחר|הנצ החמה|פלג המנחה|מנחה גדולה|חצות היומ)( |$)/.test(n)) return { kind: "daytimes" };
  if (/(^| )(תאריכ (ה)?עברי|התאריכ (ה)?עברי|מה התאריכ|איזה תאריכ|התאריכ היומ|תאריכ עברי היומ)( |$)/.test(n)) return { kind: "date" };
  const c = /^כמה\s+(?:פרקים|דפים|עמודים|פרשות|סימנים|יש)\s+(?:יש\s+)?(?:ב|במסכת\s+|בספר\s+)(.+)$/.exec(t);
  if (c) return { kind: "count", book: c[1].trim() };
  return null;
}

export function specialIntent(q: string): SpecialIntent | null {
  const n = askNorm(q);
  for (const [re, titleEn, label] of DAILY_PHRASES) if (re.test(n)) return { kind: "daily", titleEn, label };
  if (/(^| )(הפתע אותי|הפתיעו אותי|אקראי|משהו אקראי|תפתיע אותי)( |$)/.test(n)) return { kind: "random" };
  return null;
}

/** שם הקטע לפי סוג הספר: פסוק / משנה / הלכה / סעיף / קטע */
export function segmentNoun(urlRef: string): string {
  const b = parseUrlRef(urlRef)?.book;
  if (!b) return "קטע";
  if (b.corpus === "TANAKH") return "פסוק";
  if (b.corpus === "MISHNAH") return "משנה";
  if (b.corpus === "TOSEFTA" || b.corpus === "YERUSHALMI") return "הלכה";
  if (b.corpus === "HALAKHA") return /Shulchan|Tur, |Chayyei Adam/.test(b.en) ? "סעיף" : b.path ? "קטע" : "הלכה";
  return "קטע";
}

export interface FoundRef {
  urlRef: string;
  heRef: string;
  /** מספר הקטע (פסוק/משנה/שורה) אם צוין */
  segment: number | null;
  indices: Set<number>;
  /** רק שם ספר, בלי סימן ("שבת") — ייתכן שהכוונה לנושא */
  bare: boolean;
}

/**
 * מחפש מראה מקום בתוך השאלה: חלון מילים שמתחיל בשם ספר וממשיך בסימן ("ברכות ב עמוד א", "בראשית א ג").
 * שם ספר לבד ("שבת") נחשב מראה מקום רק כשהוא כל תוכן השאלה — אחרת זה כנראה נושא.
 */
export function findRef(p: ParsedQuestion): FoundRef | null {
  const idx = p.tokens.map((_, i) => i).filter((i) => !p.used.has(i) && !STOP.has(p.norm[i]));
  for (let a = 0; a < idx.length; a++) {
    for (let len = Math.min(6, idx.length - a); len >= 1; len--) {
      const win = idx.slice(a, a + len);
      // חלון רציף בשאלה המקורית בלבד
      if (win[win.length - 1] - win[0] !== len - 1) continue;
      let text = win.map((i) => p.tokens[i]).join(" ");
      let r = parseHebrewRef(text);
      // אות שימוש לפני שם הספר: "בברכות", "ובבראשית", "לשמות"
      for (let k = 1; k <= 2 && !r; k++) {
        if (!/^[ובלמש]+$/.test(text.slice(0, k)) || !/^[א-ת]{2}/.test(text.slice(k))) break;
        const r2 = parseHebrewRef(text.slice(k));
        if (r2) {
          r = r2;
          text = text.slice(k);
        }
      }
      if (!r) continue;
      const last = p.tokens[win[win.length - 1]];
      const alone = idx.length === len;
      if (len === 1 && !alone && !/\d/.test(text)) continue;
      if (len > 1 && !looksLikeSection(last) && !alone) continue;
      const parsed = parseUrlRef(r.urlRef);
      if (!parsed) continue;
      return { urlRef: parsed.base, heRef: heRefFromUrl(parsed.base), segment: parsed.focus[0] ?? null, indices: new Set(win), bare: len === 1 && alone && !/\d/.test(text) };
    }
  }
  return null;
}

/** ניקוד התאמה של מחלוקת לשאלה (לפי מילים בנושא, בשאלה, בשיטות ובנפקא מינה) */
/** מילים נפוצות מדי כדי להעיד על נושא ("רבי עקיבא" — רק "עקיבא" קובע) */
const WEAK = new Set(["רבי", "רב", "רבן", "רבנו", "רבינו", "בית", "בן", "בר", "ר"].map(askNorm));

export function scoreDispute(d: DisputeDTO, allWords: string[]): number {
  const strong = allWords.filter((w) => !WEAK.has(askNorm(w)));
  const words = strong.length ? strong : allWords;
  if (!words.length) return 0;
  const fields: [string, number][] = [
    [d.topic, 3],
    [d.question, 2],
    [d.positions.map((x) => `${x.label} ${x.summary}`).join(" "), 1],
    [`${d.nafkaMina} ${d.halakha ?? ""}`, 1],
  ];
  let score = 0;
  let hit = 0;
  for (const w of words) {
    const wn = askNorm(w).replace(/^[ובלשכמה](?=\S{3,})/, "");
    if (wn.length < 2) continue;
    let best = 0;
    for (const [text, weight] of fields) {
      const tw = askNorm(text).split(" ");
      if (tw.some((t) => t === wn || t.replace(/^[ובלשכמה]{1,2}/, "") === wn)) best = Math.max(best, weight);
    }
    if (best) hit++;
    score += best;
  }
  // דורשים התאמה של רוב המילים, כדי לא להציג מחלוקות על סמך מילה מקרית אחת
  return hit / words.length >= 0.5 ? score : 0;
}

// ---------------------------------------------------------------------------
// הרכבת התשובה
// ---------------------------------------------------------------------------

export interface AskComment {
  commentator: string;
  dibur: string | null;
  html: string;
  sourceRef: string;
  sourceHeRef?: string;
  /** מספר הקטע, כשהתשובה כוללת כמה קטעים */
  n?: number;
}
export interface AskDispute {
  id: string;
  ref: string;
  segment: number;
  heRef: string;
  topic: string;
  question: string;
  positions: { label: string; summary: string; holders: string[] }[];
  halakha: string | null;
  /** המחלוקת המלאה, לכרטיס שנפתח בלחיצה */
  full?: DisputeDTO;
}

export type AskSection =
  | { kind: "ref"; urlRef: string; heRef: string; segment: number | null; noun: string; segments: { n: number; label: string; html: string }[]; total: number }
  | { kind: "comments"; heRef: string; urlRef: string; segment: number; /** לא צוין קטע: פירושים מכמה קטעים */ many?: boolean; noun: string; commentators: string[]; comments: AskComment[] }
  | { kind: "disputes"; title: string; items: AskDispute[] }
  | { kind: "commentator"; en: string; he: string; era: string; bio: string | null; years: string | null; disputes: number; href: string | null }
  | { kind: "topic"; topic: TopicInfo }
  | { kind: "search"; query: string; total: number; hits: SearchHit[]; exact?: boolean }
  | { kind: "sources"; title: string; items: { label: string; ref: string; heRef: string }[]; note?: string }
  | { kind: "word"; word: string; entries: WordEntry[] }
  | { kind: "daily"; label: string; display: string; studyRef: string | null; url: string }
  | { kind: "know"; know: KnowAnswer }
  | { kind: "fact"; title: string; rows: { label: string; value: string }[]; note?: string; href?: string; hrefLabel?: string };

export interface KnowAnswer {
  label: string;
  t: string;
  x: string;
  ok?: string;
  no?: string;
  sides: [string, string][];
  sources: { he: string; href: string; v: { n: string; t: string }[] }[];
  page: [href: string, label: string];
  /** מנהגים שונים באותו עניין, ממפת המנהגים */
  customs: { t: string; s: string; a: string; href: string }[];
  more: string[];
}

export interface AskAnswer {
  q: string;
  /** מה זוהה בשאלה — מוצג למשתמש כדי שיבין מאיפה התשובה */
  understood: string[];
  sections: AskSection[];
  /** חלקים שלא נטענו (רשת/Sefaria) */
  problems: string[];
  /** הצעות לניסוח אחר כשלא נמצא דבר */
  suggestions: string[];
  /** שאלות המשך מוצעות לפי מה שזוהה */
  related: string[];
  /** "בקצרה" — שורה אחת שמסכמת מה נמצא (נבנית מהחלקים, לא מנוסחת) */
  brief: string | null;
  /** איפה חיפשנו, כשלא נמצא דבר */
  checked?: string[];
}

function toAskDispute(d: DisputeDTO): AskDispute {
  return {
    id: d.id,
    ref: d.ref,
    segment: d.segment,
    heRef: d.heRef,
    topic: d.topic,
    question: d.question,
    halakha: d.halakha,
    full: d,
    positions: d.positions.map((x) => ({ label: x.label, summary: x.summary, holders: x.holders.map((h) => h.nameHe) })),
  };
}

const holdersOf = (d: DisputeDTO) => new Set(d.positions.flatMap((p) => p.holders.map((h) => h.slug)));

export interface AskDeps {
  getAllDisputes: () => Promise<DisputeDTO[]>;
  /** נקרא על כל חלק ברגע שהוא מוכן (הזרמה) */
  onSection?: (s: AskSection) => void;
  /** לטעון רק חלק אחד, לפי התווית שלו (ניסיון חוזר) */
  only?: string;
}

/** המסכת של הדף היומי היום (לפי לוח Sefaria) */
export async function dafYomiMasechet(): Promise<{ en: string; he: string } | null> {
  const d = await getDailyLearning();
  const url = d.dafYomi?.url ?? d.dafYomi?.studyRef;
  if (!url) return null;
  const parsed = parseUrlRef(url.replace(/\.\d+[ab]?$/, ".2a"));
  return parsed?.book ? { en: parsed.book.en, he: parsed.book.he } : null;
}

export async function answerQuestion(q: string, deps: AskDeps): Promise<AskAnswer> {
  let question = q.trim().slice(0, 200);
  const ans: AskAnswer = { q: question, understood: [], sections: [], problems: [], suggestions: [], related: [], brief: null };
  if (!question) return ans;
  if (deps.onSection) {
    const push = ans.sections.push.bind(ans.sections);
    ans.sections.push = (...x) => {
      for (const s of x) deps.onSection!(s);
      return push(...x);
    };
  }

  // שאלה באנגלית → השאלה המקבילה בעברית
  const he = englishToHebrew(question);
  if (he) {
    ans.understood.push(`תרגום השאלה: ${he}`);
    question = he;
  }

  // "חיפוש: ..." — בלי שום זיהוי (מראה מקום/נושא/מפרש): חיפוש המילים כפי שהן. כך מבטלים זיהוי שגוי
  const plain = question.match(/^(?:חפש|חיפוש)\s*[:：]\s*(.+)$/);
  if (plain) {
    const words = plain[1].trim();
    ans.understood.push(`חיפוש מילולי, בלי זיהוי: "${words}"`);
    try {
      const r = await searchLibrary(words);
      if (r.hits.length) ans.sections.push({ kind: "search", query: words, total: r.total, hits: r.hits.slice(0, 10) });
      else ans.suggestions.push(`"${words}" לא נמצא בספרייה. נסו בלי ניקוד או מילה אחת.`);
    } catch (e) {
      ans.problems.push(`החיפוש: ${e instanceof Error ? e.message : "לא נטען"}`);
    }
    return ans;
  }

  // "דף כא" בלי מסכת → המסכת של הדף היומי הנוכחי
  const bd = bareDaf(question);
  if (bd) {
    const masechet = await dafYomiMasechet().catch(() => null);
    if (masechet) {
      question = `${masechet.he} ${toHebrewNumeral(bd.daf, false)}${bd.amud ? ` עמוד ${bd.amud === "a" ? "א" : "ב"}` : ""}`;
      ans.understood.push(`דף בלי מסכת — לפי הדף היומי: מסכת ${masechet.he}`);
    }
  }

  // חישובים מקומיים — תשובה מיידית, בלי רשת
  const tool = toolIntent(question);
  if (tool && tool.kind !== "count") {
    const now = new Date();
    if (tool.kind === "gematria") {
      ans.understood.push(`גימטריה: ${tool.text}`);
      ans.sections.push({
        kind: "fact",
        title: `הגימטריה של "${tool.text}"`,
        rows: (Object.keys(GEMATRIA_LABELS) as GematriaMethod[]).map((m) => ({ label: GEMATRIA_LABELS[m], value: String(gematria(tool.text, m)) })),
        note: "אותיות סופיות נספרות כרגילות (ך = 20).",
        href: `/tools?t=${encodeURIComponent(tool.text)}`,
        hrefLabel: "לכלי הלשון (אתב״ש, תעתיק ועוד) ←",
      });
    } else if (tool.kind === "shabbat") {
      const fri = nextFriday(now);
      ans.understood.push("זמני שבת");
      ans.sections.push({
        kind: "fact",
        title: `זמני השבת הקרובה (${new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(fri.getFullYear(), fri.getMonth(), fri.getDate())))})`,
        rows: CITIES.filter((c) => ["jerusalem", "tel-aviv", "haifa", "beer-sheva"].includes(c.id)).map((c) => {
          const t = shabbatTimes(fri, c);
          return { label: c.he, value: `הדלקת נרות ${fmtTime(t.candles, c.tz)} · הבדלה ${fmtTime(t.havdalah, c.tz)}` };
        }),
        note: "הדלקת נרות לפי המנהג הנפוץ בכל עיר; צאת השבת לפי 8.5°. חישוב מקומי — דיוק של כדקה–שתיים.",
        href: "/tools#shabbat",
        hrefLabel: "עיר אחרת ושבתות הבאות ←",
      });
    } else if (tool.kind === "daytimes") {
      const city = CITIES[0];
      const t = dayTimes(now, city);
      ans.understood.push("זמני היום");
      ans.sections.push({
        kind: "fact",
        title: `זמני היום ב${city.he}`,
        rows: DAY_TIME_LABELS.map(([k, label]) => ({ label, value: fmtTime(t[k], city.tz) })),
        note: "שעות זמניות לפי הגר״א; עלות השחר 16.1°, צאת הכוכבים 8.5°. חישוב מקומי משוער — לפסיקה יש להיעזר בלוח מוסמך.",
        href: "/tools#shabbat",
        hrefLabel: "עיר ותאריך אחרים ←",
      });
    } else if (tool.kind === "date") {
      const h = hebrewDateParts(now);
      const eve = hebrewDateParts(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
      ans.understood.push("התאריך העברי");
      ans.sections.push({
        kind: "fact",
        title: "התאריך העברי היום",
        rows: [
          { label: "היום", value: h?.text ?? "—" },
          { label: "מהשקיעה", value: eve?.text ?? "—" },
        ],
        note: "לפי השעון של השרת; היום העברי מתחלף בשקיעה.",
        href: "/tools",
        hrefLabel: "המרת תאריך אחר ←",
      });
    } else {
      const today = omerDay(now);
      const tonight = omerDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
      ans.understood.push("ספירת העומר");
      ans.sections.push({
        kind: "fact",
        title: "ספירת העומר",
        rows: [
          ...(today ? [{ label: "היום", value: `${omerText(today)} (${omerSefira(today)})` }] : []),
          ...(tonight ? [{ label: "הערב סופרים", value: omerText(tonight) }] : []),
        ],
        note: today || tonight ? undefined : "היום אינו בימי ספירת העומר (ט״ז בניסן – ה׳ בסיון).",
        href: "/tools",
        hrefLabel: "ספירה לתאריך אחר ←",
      });
    }
    ans.related = ["מה התאריך העברי", "זמני שבת", "זמני היום", "גימטריה של שלום", "ספירת העומר"].filter((x) => askNorm(x) !== askNorm(question)).slice(0, 2);
    ans.brief = briefOf(ans);
    return ans;
  }
  if (tool?.kind === "count") {
    const r = parseHebrewRef(tool.book);
    const b = r ? parseUrlRef(r.urlRef)?.book : undefined;
    if (b) {
      ans.understood.push(`ספר: ${b.he}`);
      ans.sections.push({ kind: "fact", title: `${b.he} (${CORPUS_LABELS[b.corpus]})`, rows: [{ label: "היקף", value: bookFact(b) }, { label: "מדף", value: b.group }], href: `/book/${bookUrlTitle(b)}`, hrefLabel: "לתוכן העניינים ←" });
      ans.brief = briefOf(ans);
      return ans;
    }
  }

  // מאגר הידע המקומי: כינוי, ״למה״, ״מתי מותר״, מצב רוח או מושג
  const { answerKnow } = await import("./know-answer");
  const known = answerKnow(question);
  if (known?.nick) {
    const n = known.nick;
    ans.understood.push(`כינוי של ${n.n}`);
    ans.sections.push({ kind: "fact", title: n.n, rows: [{ label: "נקרא גם", value: n.al.join(", ") }, { label: "מה ידוע", value: n.x }], href: known.href, hrefLabel: known.hrefLabel });
  } else if (known?.know) {
    ans.understood.push(`${known.know.label}: ${known.know.t}`);
    ans.sections.push({ kind: "know", know: known.know });
    if (known.stop) {
      ans.related = known.know.more.slice(0, 4);
      ans.brief = briefOf(ans);
      return ans;
    }
  }

  // ראשי תיבות / מונח / מילה ארמית מהמילון המובנה
  const glossQ = question.replace(/^(מה\s+(זה|פירוש|הפירוש של|הכוונה ב)|פירוש)\s+/, "").replace(/[?]+$/, "").trim();
  const gloss = known?.know ? null : glossQ.split(/\s+/).length <= 3 ? glossaryExact(glossQ) : null;
  if (gloss) {
    ans.understood.push(`${GLOSS_KIND_LABELS[gloss.kind]}: ${gloss.term}`);
    ans.sections.push({ kind: "fact", title: gloss.term, rows: [{ label: GLOSS_KIND_LABELS[gloss.kind], value: gloss.meaning }], href: `/dictionary?q=${encodeURIComponent(gloss.term)}`, hrefLabel: "למילון ←" });
    // ראשי תיבות לבדם — התשובה היא הפענוח (חיפוש נושא על "קו" רק מבלבל)
    if (gloss.kind === "abbr") {
      ans.brief = briefOf(ans);
      return ans;
    }
  }

  // "כל הפסוקים עם המילה אור בבראשית" — חיפוש מילה מדויקת בתוך ספר אחד
  const wib = wordInBook(question);
  if (wib) {
    ans.understood.push(`המילה "${wib.word}" ב${wib.book.he}`);
    try {
      const r = await searchLibrary(wib.word, { exact: true, book: wib.book.en });
      if (r.hits.length) ans.sections.push({ kind: "search", query: `${wib.word} · ${wib.book.he}`, total: r.total, hits: r.hits.slice(0, 20), exact: true });
      else ans.suggestions.push(`המילה "${wib.word}" לא נמצאה כלשונה ב${wib.book.he}. נסו בלי ניקוד או בצורה אחרת (עם/בלי ה׳ הידיעה).`);
    } catch (e) {
      ans.problems.push(`החיפוש: ${e instanceof Error ? e.message : "לא נטען"}`);
    }
    ans.related = [`כמה פעמים מופיעה המילה ${wib.word} בתנ״ך`, `איפה כתוב ${wib.word}`].filter((x) => askNorm(x) !== askNorm(question));
    ans.brief = briefOf(ans);
    return ans;
  }

  // "איפה כתוב ..." — חיפוש ביטוי מדויק בכל הספרייה
  const where = whereWritten(question);
  if (where) {
    ans.understood.push(`ביטוי מדויק: "${where}"`);
    try {
      const r = await searchLibrary(where, { exact: true });
      if (r.hits.length) ans.sections.push({ kind: "search", query: where, total: r.total, hits: r.hits.slice(0, 10), exact: true });
      else ans.suggestions.push(`הביטוי "${where}" לא נמצא כלשונו. נסו בלי ניקוד, או חלק מהביטוי.`);
    } catch (e) {
      ans.problems.push(`החיפוש: ${e instanceof Error ? e.message : "לא נטען"}`);
    }
    ans.related = [`${where}`].filter((x) => askNorm(x) !== askNorm(question));
    ans.brief = briefOf(ans);
    return ans;
  }

  // "כמה פעמים מופיעה המילה שלום בתנ״ך" — מספר הקטעים שבהם מופיעה (לפי החיפוש של Sefaria)
  const wc = wordCountQuestion(question);
  if (wc) {
    ans.understood.push(`ספירת הופעות: "${wc.word}" ${wc.where}`);
    try {
      const r = await searchLibrary(wc.word, { exact: true, corpus: wc.corpus });
      ans.sections.push({
        kind: "fact",
        title: `"${wc.word}" ${wc.where}`,
        rows: [{ label: "נמצא ב", value: r.total ? `${r.total.toLocaleString("he-IL")} קטעים` : "לא נמצא כלשונו" }],
        note: "הספירה היא של קטעים (פסוקים/משניות/שורות) שבהם הביטוי מופיע כלשונו, לפי מנוע החיפוש של Sefaria — לא של כל מופע בתוך קטע.",
        href: `/search?q=${encodeURIComponent(wc.word)}${wc.corpus ? `&corpus=${wc.corpus}` : ""}`,
        hrefLabel: "לכל התוצאות ←",
      });
      if (r.hits.length) ans.sections.push({ kind: "search", query: wc.word, total: r.total, hits: r.hits.slice(0, 10), exact: true });
    } catch (e) {
      ans.problems.push(`החיפוש: ${e instanceof Error ? e.message : "לא נטען"}`);
    }
    ans.brief = briefOf(ans);
    return ans;
  }

  // "מה ההלכה ב…" — חיפוש בספרי ההלכה (רמב״ם, שולחן ערוך, משנה ברורה)
  const hq = halakhaQuestion(question);
  if (hq) {
    ans.understood.push(`שאלה הלכתית: ${hq}`);
    try {
      const r = await searchLibrary(hq, { corpus: "HALAKHA" });
      if (r.hits.length) ans.sections.push({ kind: "search", query: hq, total: r.total, hits: r.hits.slice(0, 10) });
      else ans.suggestions.push(`לא מצאנו "${hq}" בספרי ההלכה. נסו מילה אחרת לאותו נושא.`);
    } catch (e) {
      ans.problems.push(`החיפוש: ${e instanceof Error ? e.message : "לא נטען"}`);
    }
    ans.understood.push("המקורות מוצגים כפי שהם — לפסק הלכה למעשה שאלו רב.");
    ans.related = [hq, `מה אומר רש״י על ${hq}`].filter((x) => askNorm(x) !== askNorm(question));
    ans.brief = briefOf(ans);
    return ans;
  }

  // "מי כתב את ספר ישעיהו" — המחבר והתקופה לפי המסורת
  const wrote = whoWrote(question);
  if (wrote) {
    const a = bookAuthor(wrote);
    ans.understood.push(`מחבר הספר: ${wrote.he}`);
    ans.sections.push({
      kind: "fact",
      title: `מי כתב את ${wrote.he}?`,
      rows: [
        { label: "מחבר", value: a.author },
        { label: "תקופה", value: a.era },
        ...(a.source ? [{ label: "מקור", value: a.source.label }] : []),
      ],
      note: "לפי המסורת ולפי הידוע על חתימת הספר.",
      href: a.source ? studyHref(a.source.ref) : `/book/${bookUrlTitle(wrote)}`,
      hrefLabel: a.source ? `ל${a.source.label} ←` : "לספר ←",
    });
    ans.related = [`${wrote.he}`, "מי כתב את תהילים"].filter((x) => askNorm(x) !== askNorm(question));
    ans.brief = briefOf(ans);
    return ans;
  }

  // "מה ההבדל בין ק״ו לגזירה שווה" — שני מונחים מהמילון זה מול זה
  const diff = differenceTerms(question);
  if (diff) {
    const g = diff.map((t) => glossaryExact(t));
    if (g[0] && g[1]) {
      ans.understood.push(`השוואה: ${g[0].term} / ${g[1].term}`);
      ans.sections.push({
        kind: "fact",
        title: `${g[0].term} ↔ ${g[1].term}`,
        rows: g.map((x) => ({ label: x!.term, value: x!.meaning })),
        note: "הפירושים מהמילון המובנה של האתר. להעמקה — חיפוש כל מונח בספרייה.",
        href: `/dictionary?q=${encodeURIComponent(g[0].term)}`,
        hrefLabel: "למילון ←",
      });
      ans.related = [g[0].term, g[1].term];
      ans.brief = briefOf(ans);
      return ans;
    }
  }

  // תיקון כתיב בשם ספר לפני סימן: "ברשית א" → "בראשית א"
  let q2 = question;
  const p0 = parseQuestion(question);
  if (!findRef(p0) && !specialIntent(question)) {
    for (let i = 0; i + 1 < p0.tokens.length; i++) {
      if (p0.used.has(i) || STOP.has(p0.norm[i]) || p0.norm[i].length < 3 || !looksLikeSection(p0.tokens[i + 1])) continue;
      const fix = suggestBooks(p0.tokens[i], 1)[0];
      const fixed = fix ? [...p0.tokens.slice(0, i), fix.he, ...p0.tokens.slice(i + 1)].join(" ") : null;
      if (fixed && findRef(parseQuestion(fixed))) {
        q2 = fixed;
        ans.understood.push(`תיקון כתיב: "${p0.tokens[i]}" ← ${fix!.he}`);
        break;
      }
    }
  }
  const p = q2 === question ? p0 : parseQuestion(q2);
  let ref = findRef(p);

  // "פרשת לך לך" → תחילת הפרשה
  const parasha = findParasha(question);
  if (parasha) {
    const urlRef = `${parasha.book}.${parasha.start[0]}`;
    ref = { urlRef, heRef: heRefFromUrl(urlRef), segment: parasha.start[1], indices: new Set(p.tokens.map((_, i) => i)), bare: false };
    ans.understood.push(`פרשת ${parasha.he}`);
    ans.sections.push({
      kind: "fact",
      title: `פרשת ${parasha.he}`,
      rows: [
        { label: "ספר", value: heRefFromUrl(parasha.book) },
        { label: "פרקים ופסוקים", value: parashaRange(parasha) },
      ],
      href: studyHref(`${urlRef}.${parasha.start[1]}`),
      hrefLabel: "לתחילת הפרשה ←",
    });
  }

  // "מה הפשט ב..." בתנ״ך בלי מפרש — רש״י ואבן עזרא, פרשני הפשט
  if (ref && !p.commentators.length && /^(מה|מהו)\s+(ה)?פשט/.test(question) && parseUrlRef(ref.urlRef)?.book?.corpus === "TANAKH") {
    p.commentators.push({ en: "Rashi", he: "רש״י", era: "RISHONIM" }, { en: "Ibn Ezra", he: "אבן עזרא", era: "RISHONIM" });
    ans.understood.push("פשט: רש״י ואבן עזרא");
  }

  // שם ספר/מסכת לבד ("ברכות", "מסכת שבת") — כרטיס הספר לפני הטקסט
  const bareBook = ref?.bare ? parseUrlRef(ref.urlRef)?.book : undefined;
  if (bareBook) {
    const a = bookAuthor(bareBook);
    ans.sections.push({
      kind: "fact",
      title: `${bareBook.he} (${CORPUS_LABELS[bareBook.corpus]})`,
      rows: [
        { label: "היקף", value: bookFact(bareBook) },
        { label: "מדף", value: bareBook.group },
        { label: "מחבר", value: a.author },
        { label: "תקופה", value: a.era },
      ],
      href: `/book/${bookUrlTitle(bareBook)}`,
      hrefLabel: "לתוכן העניינים ←",
    });
  }

  // לימוד יומי / מקום אקראי
  const intent = specialIntent(question);
  if (intent?.kind === "random") {
    const parsed = parseUrlRef(randomUnit());
    if (parsed) {
      ref = { urlRef: parsed.base, heRef: heRefFromUrl(parsed.base), segment: null, indices: new Set(p.tokens.map((_, i) => i)), bare: false };
      ans.understood.push("מקום אקראי מהספרייה");
    }
  } else if (intent?.kind === "daily") {
    try {
      const when = parseDateExpr(question, new Date());
      const d = await getDailyLearning(when ?? undefined);
      if (when) ans.understood.push(`תאריך: ${new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(when)}`);
      const item = intent.titleEn === "Daf Yomi" ? d.dafYomi : d.items.find((i) => i.titleEn === intent.titleEn);
      if (item) {
        ans.understood.push(`${intent.label}: ${item.displayHe}`);
        ans.sections.push({ kind: "daily", label: intent.label, display: item.displayHe, studyRef: item.studyRef, url: item.url });
        const parsed = item.studyRef ? parseUrlRef(item.studyRef) : null;
        if (parsed?.book) ref = { urlRef: parsed.base, heRef: heRefFromUrl(parsed.base), segment: parsed.focus[0] ?? null, indices: new Set(p.tokens.map((_, i) => i)), bare: false };
      }
    } catch {
      ans.problems.push(`${intent.label}: לוח הלימוד היומי לא נטען מ-Sefaria`);
    }
  }
  const content = contentTokens(p, ref?.indices);
  const contentText = content.join(" ");

  // מראה מקום שהמנתח המקומי לא זיהה — Sefaria (גם מזהה נושאים)
  let nameInfo: Awaited<ReturnType<typeof getNameInfo>> | null = null;
  const nameQuery = (ref ? contentText : contentTokens(p).join(" ")) || question;
  try {
    nameInfo = await getNameInfo(nameQuery);
  } catch {
    nameInfo = null;
  }
  if (!ref && nameInfo?.isRef && nameInfo.ref && /\d/.test(nameInfo.ref)) {
    const sr = sefariaRefToStudyRef(nameInfo.ref);
    const parsed = sr ? parseUrlRef(sr) : null;
    if (parsed?.book) ref = { urlRef: parsed.base, heRef: heRefFromUrl(parsed.base), segment: parsed.focus[0] ?? null, indices: new Set(), bare: false };
  }

  const noun = ref ? segmentNoun(ref.urlRef) : "קטע";
  if (ref) ans.understood.push(`מראה מקום: ${ref.heRef}${ref.segment ? ` (${noun} ${toHebrewNumeral(ref.segment, false)})` : ""}`);
  for (const c of p.commentators) ans.understood.push(`מפרש: ${c.he}`);

  // חג/מועד — המקורות המרכזיים (רק כשלא נשאלה שאלה על מקום או מפרש)
  const holiday = !ref && !p.commentators.length ? findHoliday(question) : null;
  if (holiday) {
    ans.understood.push(`מועד: ${holiday.he}`);
    ans.sections.push({
      kind: "sources",
      title: `${holiday.he} — מקורות מרכזיים`,
      items: holiday.sources.map((x) => ({ label: x.label, ref: x.ref, heRef: heRefFromUrl(x.ref) })),
      note: "רשימה עריכתית של נקודות פתיחה ללימוד; כל מקור נפתח במסך הלימוד עם המפרשים.",
    });
  }
  const lifeQ = p.commentators.length === 1 && /(^| )(מתי חי|מתי נולד|מתי נפטר|באיזה דור|באיזו תקופה|באיזו שנה)/.test(askNorm(question).replace(/[?]/g, ""));

  const tasks: Promise<void>[] = [];
  const guard = (label: string, f: () => Promise<void>) =>
    (!deps.only || deps.only === label) &&
    tasks.push(
      f().catch((e) => {
        ans.problems.push(`${label}: ${e instanceof Error ? e.message : "לא נטען"}`);
      }),
    );

  const disputesP = deps.getAllDisputes().catch(() => [] as DisputeDTO[]);
  const order: Record<AskSection["kind"], number> = { know: -1, fact: 0, daily: 0, sources: 1, comments: 1, ref: 2, disputes: 3, commentator: lifeQ ? 0 : 4, topic: 5, word: 6, search: 7 };

  // 1) מראה מקום: הטקסט, ופירושי המפרשים שנשאלו עליו
  if (ref) {
    const r = ref;
    guard("טקסט המקור", async () => {
      const raw = await getRawText(r.urlRef);
      const { segments } = buildSegments(raw, r.urlRef);
      const pick = r.segment ? segments.filter((s) => s.n === r.segment) : segments.slice(0, 3);
      ans.sections.push({ kind: "ref", urlRef: r.urlRef, heRef: r.heRef, segment: r.segment, noun, segments: pick.map((s) => ({ n: s.n, label: s.label, html: s.html })), total: segments.length });
    });
    if (p.commentators.length) {
      guard("הפירושים", async () => {
        const names = p.commentators.map((c) => c.en);
        const seg = r.segment ?? 1;
        let comments: AskComment[];
        if (r.segment) {
          const groups = await getSegmentCommentary(r.urlRef, seg, names);
          comments = groups.flatMap((g) => g.comments.map((c) => ({ commentator: g.he, dibur: c.dibur, html: c.bodyHtml, sourceRef: c.sourceRef, sourceHeRef: c.sourceHeRef })));
        } else {
          // לא צוין קטע: הפירושים מכל הפרק, לפי הסדר
          const all = await getChapterCommentary(r.urlRef, names, 40);
          comments = all.flatMap(({ n, groups }) => groups.flatMap((g) => g.comments.map((c) => ({ n, commentator: g.he, dibur: c.dibur, html: c.bodyHtml, sourceRef: c.sourceRef, sourceHeRef: c.sourceHeRef }))));
        }
        ans.sections.push({ kind: "comments", heRef: r.heRef, urlRef: r.urlRef, segment: seg, many: !r.segment, noun, commentators: p.commentators.map((c) => c.he), comments: comments.slice(0, r.segment ? 12 : 40) });
      });
    }
  }

  // 2) מחלוקות ממופות: לפי מקום, לפי מפרשים, או לפי מילות הנושא
  guard("מפת המחלוקות", async () => {
    const all = await disputesP;
    const slugs = p.commentators.map((c) => c.en);
    let items: DisputeDTO[] = [];
    let title = "";
    if (ref) {
      items = all.filter((d) => d.ref === ref!.urlRef && (!ref!.segment || d.segment === ref!.segment));
      title = `מחלוקות ממופות ב${ref.heRef}`;
    } else if (slugs.length >= 2) {
      // שני מפרשים: היכן הם בשיטות שונות
      items = all.filter((d) => {
        const posOf = (s: string) => d.positions.findIndex((x) => x.holders.some((h) => h.slug === s));
        const pos = slugs.map(posOf);
        return pos.every((x) => x >= 0) && new Set(pos).size > 1;
      });
      title = `היכן ${p.commentators.map((c) => c.he).join(" ו")} חלוקים`;
    } else if (slugs.length === 1) {
      items = all.filter((d) => holdersOf(d).has(slugs[0]));
      title = `מחלוקות שבהן ${p.commentators[0].he} משתתף`;
    }
    if (!items.length && content.length) {
      const scored = all.map((d) => ({ d, s: scoreDispute(d, content) })).filter((x) => x.s > 0);
      scored.sort((a, b) => b.s - a.s);
      items = scored.slice(0, 5).map((x) => x.d);
      title = "מחלוקות ממופות בנושא";
    }
    if (items.length) ans.sections.push({ kind: "disputes", title, items: items.slice(0, 8).map(toAskDispute) });
    else if (p.wantsDispute && slugs.length >= 2) ans.suggestions.push(`עדיין לא מופתה מחלוקת בין ${p.commentators.map((c) => c.he).join(" ל")}. אפשר להציע אחת ב"הצעת מחלוקת".`);
  });

  // 3) מפרש בלי מקום — פרופיל
  if (!ref && p.commentators.length === 1) {
    const c = p.commentators[0];
    guard("פרופיל המפרש", async () => {
      const topic = topicForCommentator(c.en);
      const a = topic ? await getAuthor(topic) : null;
      const all = await disputesP;
      const years = a?.birthYear || a?.deathYear ? `${a.birthYear ?? "?"}–${a.deathYear ?? "?"}` : null;
      ans.sections.push({
        kind: "commentator",
        en: c.en,
        he: c.he,
        era: ERA_LABELS[c.era],
        bio: a?.bioHe ?? null,
        years,
        disputes: all.filter((d) => holdersOf(d).has(c.en)).length,
        href: `/commentators/${encodeURIComponent(c.en)}`,
      });
    });
  }

  // 4) נושא (מושג/אישיות) מ-Sefaria
  const topicPick = !p.commentators.length ? nameInfo?.topics.find((t) => askNorm(t.title) === askNorm(nameQuery)) ?? (content.length <= 3 ? nameInfo?.topics.find((t) => t.primary) : undefined) : undefined;
  if (topicPick && (!ref || ref.bare || content.length > 0)) {
    guard("הנושא", async () => {
      const t = await getTopic(topicPick.slug);
      if (t && (t.description || t.sources.length >= 3)) {
        ans.understood.push(`נושא: ${t.titleHe}`);
        // הטקסט של המקורות הראשונים. בלי רשת מוצגים רק מראי המקום
        const top = t.sources.slice(0, 5);
        const { texts } = await fetchTexts(top.map((x) => x.ref)).catch(() => ({ texts: {} as Record<string, string> }));
        const sources = t.sources.map((x) => (texts[x.ref] ? { ...x, html: sanitizeHtml(texts[x.ref]) } : x));
        ans.sections.push({ kind: "topic", topic: { ...t, sources } });
      }
    });
  }

  // 5) מילה אחת — מילון
  if (content.length === 1 && !ref && !holiday && !p.commentators.length && /[א-ת]/.test(content[0])) {
    guard("המילון", async () => {
      const entries = await lookupWord(content[0]);
      if (entries.length) ans.sections.push({ kind: "word", word: content[0], entries: entries.slice(0, 4) });
    });
  }

  // 6) חיפוש בכל הספרייה
  if (!ref && !holiday && !lifeQ && content.length && content.length <= 8) {
    guard("החיפוש", async () => {
      const r = await searchLibrary(contentText);
      if (r.hits.length) ans.sections.push({ kind: "search", query: contentText, total: r.total, hits: r.hits.slice(0, 10) });
    });
  }

  await Promise.all(tasks);
  ans.related = ans.sections.length ? relatedQuestions(ans, p.commentators, ref, nameQuery) : [];
  ans.sections.sort((a, b) => order[a.kind] - order[b.kind]);
  if (!ref) {
    // "האם התכוונתם" — שם ספר בשגיאת כתיב ("ברשית א") → שאלה מתוקנת
    for (let i = 0; i < p.tokens.length; i++) {
      if (p.used.has(i) || STOP.has(p.norm[i]) || p.norm[i].length < 3) continue;
      // רק כשאין תשובה, או כשאחרי המילה בא סימן ("ברשית א") — אחרת מילה רגילה עלולה "להיתקן" לשם ספר
      if (ans.sections.length && !(i + 1 < p.tokens.length && looksLikeSection(p.tokens[i + 1]))) continue;
      const fix = suggestBooks(p.tokens[i], 1)[0];
      if (fix) {
        ans.related.unshift([...p.tokens.slice(0, i), fix.he, ...p.tokens.slice(i + 1)].join(" "));
        if (!ans.sections.length) ans.suggestions.push(`אולי התכוונתם ל"${fix.he}"?`);
        break;
      }
    }
    ans.related = [...new Set(ans.related)].slice(0, 4);
  }
  if (deps.onSection) delete (ans.sections as { push?: unknown }).push;
  if (lifeQ) ans.understood.push("שאלה: מתי חי");
  ans.brief = briefOf(ans);
  if (!ans.sections.length) {
    ans.checked = CHECKED;
    ans.suggestions.push("נסו מראה מקום (\"ברכות ב עמוד א\"), מפרש ומקום (\"רש״י על בראשית א א\"), שני מפרשים (\"רמב״ן ורש״י\"), או מושג (\"תפילין\").");
  }
  return ans;
}

/** "איפה כתוב 'הוו מתונים בדין'" → הביטוי לחיפוש מדויק */
/** "מי כתב את ספר ישעיהו" / "מי חיבר את המשנה" → הספר */
export function whoWrote(q: string): Book | null {
  const m = q.trim().replace(/[?？]+$/, "").match(/^(?:מי\s+(?:כתב|חיבר|ערך|חתם|סידר)(?:\s+את)?|מי\s+המחבר\s+של|מי\s+חיבר)\s+(.+)$/);
  if (!m) return null;
  const name = m[1].replace(/^(ספר|מסכת|מגילת)\s+/, "").trim();
  const special: Record<string, string> = { "המשנה": "Mishnah Berakhot", "משנה": "Mishnah Berakhot", "התלמוד": "Berakhot", "הגמרא": "Berakhot", "התלמוד הבבלי": "Berakhot", "הירושלמי": "Jerusalem Talmud Berakhot", "התלמוד הירושלמי": "Jerusalem Talmud Berakhot", "התוספתא": "Tosefta Berakhot", "התורה": "Genesis", "תורה": "Genesis", "השולחן ערוך": "Shulchan Arukh, Orach Chayim", "שולחן ערוך": "Shulchan Arukh, Orach Chayim", "משנה תורה": "Mishneh Torah, Foundations of the Torah", "המשנה תורה": "Mishneh Torah, Foundations of the Torah" };
  const sp = special[m[1].trim()] ?? special[name];
  if (sp) return findBook(sp) ?? null;
  for (const t of [name, `${name} א`, `${name} ב`]) {
    const r = parseHebrewRef(t);
    const b = r ? parseUrlRef(r.urlRef)?.book : undefined;
    if (b) return b;
  }
  return null;
}

/** "מה ההבדל בין X ל-Y" → [X, Y] */
export function differenceTerms(q: string): [string, string] | null {
  const m = q.trim().replace(/[?？]+$/, "").match(/^מה\s+(?:ההבדל|ההפרש|החילוק)\s+בין\s+(.+?)\s+(?:לבין\s+|ל-?)(\S.*)$/);
  if (!m) return null;
  const a = m[1].trim();
  const b = m[2].trim();
  return a && b ? [a, b] : null;
}

/** "כל הפסוקים עם המילה X בספר Y" / "פסוקים עם X ב-Y" / "איפה מופיעה המילה X ב-Y" → מילה + ספר */
export function wordInBook(q: string): { word: string; book: Book } | null {
  const m = q
    .trim()
    .replace(/[?？]+$/, "")
    .match(/^(?:(?:כל\s+)?ה?(?:פסוקים|משניות|קטעים|מקומות)\s+(?:עם|שבהם|שיש\s+בהם|שמופיעה\s+בהם)|איפה\s+(?:מופיעה|מופיע|כתובה|כתוב))\s+(?:ה?מילה\s+)?["״“”']?([א-ת\u0591-\u05C7]{2,20})["״“”']?\s+(?:בספר\s+|במסכת\s+|ב-?)(.+)$/);
  if (!m) return null;
  const name = m[2].replace(/^(ספר|מסכת)\s+/, "").trim();
  for (const t of [name, `${name} א`, `${name} ב`]) {
    const r = parseHebrewRef(t);
    const b = r ? parseUrlRef(r.urlRef)?.book : undefined;
    if (b) return { word: m[1], book: b };
  }
  return null;
}

export function whereWritten(q: string): string | null {
  const m = q.trim().match(/^(?:איפה|היכן|מאיפה|מהיכן|מה המקור (?:של|ל))\s+(?:זה\s+)?(?:כתוב|נאמר|מופיע|מובא|כתובה|נאמרה|מופיעה|מקורו של|המקור של)\s+(.+?)[?？]*$/);
  if (!m) return null;
  const phrase = m[1].replace(/^(ש|ה)(?=["״“”])/, "").replace(/^["״“”'׳]+|["״“”'׳]+$/g, "").trim();
  return phrase.split(/\s+/).length >= 2 && /[א-ת]/.test(phrase) ? phrase.slice(0, 80) : null;
}

const COUNT_CORPUS: [RegExp, Corpus, string][] = [
  [/^ב?(?:תנ["״]?ך|מקרא)$/, "TANAKH", "בתנ״ך"],
  [/^ב?(?:תורה|חומש)$/, "TANAKH", "בתנ״ך"],
  [/^ב?(?:ש["״]?ס|תלמוד|גמרא|בבלי|תלמוד בבלי)$/, "BAVLI", "בתלמוד הבבלי"],
  [/^ב?משנה$/, "MISHNAH", "במשנה"],
  [/^ב?(?:ירושלמי|תלמוד ירושלמי)$/, "YERUSHALMI", "בירושלמי"],
  [/^ב?(?:מדרש|מדרשים)$/, "MIDRASH", "במדרש"],
  [/^ב?(?:ספרי המוסר|ספרי מוסר|ספרי המחשבה)$/, "MACHSHAVA", "בספרי המוסר והמחשבה"],
];

/** "כמה פעמים מופיעה המילה שלום בתנ״ך" → המילה והקורפוס (אם צוין) */
export function wordCountQuestion(q: string): { word: string; corpus: Corpus | null; where: string } | null {
  const m = q
    .trim()
    .replace(/[?？]+$/, "")
    .match(/^כמה (?:פעמים|פעם) (?:מופיע|מופיעה|מופיעות|מופיעים|כתוב|כתובה|נזכר|נזכרת|נאמר|יש(?: את)?)\s+(?:המילה|המלה|הביטוי|השם|המונח)?\s*(.+?)$/);
  if (!m) return null;
  let rest = m[1].trim();
  let corpus: Corpus | null = null;
  let where = "בכל הספרייה";
  const parts = rest.split(/\s+/);
  for (let k = Math.min(3, parts.length - 1); k >= 1; k--) {
    const tail = parts.slice(parts.length - k).join(" ");
    const hit = COUNT_CORPUS.find(([re]) => re.test(tail));
    if (hit) {
      corpus = hit[1];
      where = hit[2];
      rest = parts.slice(0, parts.length - k).join(" ");
      break;
    }
  }
  const word = rest.replace(/^["״“”'׳]+|["״“”'׳]+$/g, "").trim();
  return word && /[א-ת]/.test(word) && word.split(/\s+/).length <= 4 ? { word: word.slice(0, 60), corpus, where } : null;
}

/** "מה ההלכה בברכת המזון" / "מה הדין לגבי מוקצה" → הנושא (לחיפוש בספרי ההלכה) */
export function halakhaQuestion(q: string): string | null {
  const m = q
    .trim()
    .replace(/[?？]+$/, "")
    .match(/^(?:מה|מהי|מה היא)?\s*(?:ההלכה|הלכה|הדין|דין|הפסק)\s+(?:ב|לגבי |על |של |בעניין |בענין )(.+)$/);
  if (!m) return null;
  const topic = m[1].replace(/^ה(?=[א-ת]{3})/, (x) => x).trim();
  return topic.length >= 2 ? topic.slice(0, 60) : null;
}

const CHECKED = ["מראי מקום בכל ספרי הספרייה", "שמות מפרשים וכינויים", "מושגים, טעמים ושאלות מעשיות", "המילון וראשי התיבות", "מפת המחלוקות", "אינדקס הנושאים של Sefaria", "חיפוש מילים בכל הספרייה"];

/** רמת הוודאות: נקבעת לפי סוג המקורות שבתשובה, ולא לפי הניסוח */
export function certaintyOf(sections: AskSection[]): { level: 0 | 1 | 2 | 3; t: string; x: string } {
  const has = (...k: AskSection["kind"][]) => sections.some((s) => k.includes(s.kind));
  if (!sections.length) return { level: 0, t: "לא מצאתי", x: "אין לי מקור לשאלה הזאת, ולכן אין תשובה." };
  const split = has("disputes") || sections.some((s) => s.kind === "know" && (s.know.sides.length > 1 || s.know.customs.length > 0));
  if (split) return { level: 2, t: "יש כאן יותר מדעה אחת", x: "הדעות מובאות זו לצד זו. להלכה למעשה שואלים רב." };
  if (sections.some((s) => s.kind === "know" && !s.know.sources.length)) return { level: 1, t: "מנהג בלי מקור קדום", x: "זה הסבר מקובל. לא מצאנו לו מקור שאפשר להציג." };
  if (has("ref", "comments", "daily", "sources", "know")) return { level: 3, t: "יש מקור מפורש", x: "המקור מופיע כאן, ואפשר לקרוא אותו במלואו." };
  if (has("fact", "word", "commentator", "topic")) return { level: 2, t: "מידע כללי", x: "עובדה, הגדרה או סיכום. כדאי לפתוח את המקור." };
  return { level: 1, t: "התאמה חלקית", x: "נמצאו קטעים עם המילים שלכם. ייתכן שאינם עונים על השאלה." };
}

/** שורת "בקצרה": מה נמצא, לפי החלקים (בלי ניסוח חופשי) */
export function briefOf(ans: Pick<AskAnswer, "sections">): string | null {
  const parts: string[] = [];
  for (const s of ans.sections) {
    if (s.kind === "know") parts.push(s.know.x);
    else if (s.kind === "fact") parts.push(s.rows.length === 1 ? `${s.title}: ${s.rows[0].value}` : s.title);
    else if (s.kind === "daily") parts.push(`${s.label}: ${s.display}`);
    else if (s.kind === "ref") parts.push(`הטקסט של ${s.heRef}`);
    else if (s.kind === "comments") parts.push(`${countOf(s.comments.length, "פירושים")} (${s.commentators.join(", ")})`);
    else if (s.kind === "disputes") parts.push(s.items.length === 1 ? "מחלוקת ממופה אחת" : `${s.items.length} מחלוקות ממופות`);
    else if (s.kind === "commentator") parts.push(`${s.he}${s.years ? ` (${s.years})` : ""} — ${s.era}`);
    else if (s.kind === "topic") parts.push(`הנושא "${s.topic.titleHe}"`);
    else if (s.kind === "word") parts.push(`${s.entries.length} ערכים במילון`);
    else if (s.kind === "search") parts.push(`${s.total.toLocaleString("he")} תוצאות חיפוש${s.exact ? " לביטוי המדויק" : ""}`);
    else if (s.kind === "sources") parts.push(countOf(s.items.length, "מקורות מרכזיים"));
  }
  return parts.length ? parts.slice(0, 4).join(" · ") : null;
}

/** שאלות המשך מוצעות — נבנות ממה שזוהה (לא מנוחשות) */
export function relatedQuestions(ans: AskAnswer, commentators: CommentatorMention[], ref: FoundRef | null, topicText: string): string[] {
  const out: string[] = [];
  const he = commentators.map((c) => c.he);
  // שאלות המשך לפי סוג המקום: תנ״ך / בבלי / משנה / הלכה
  if (ref) {
    const place = `${ref.heRef}${ref.segment ? ` ${toHebrewNumeral(ref.segment, false)}` : ""}`;
    const corpus = parseUrlRef(ref.urlRef)?.book?.corpus;
    const byCorpus: Record<string, string[]> = {
      TANAKH: ["רש״י", "רמב״ן", "אבן עזרא"],
      BAVLI: ["רש״י", "תוספות"],
      MISHNAH: ["ברטנורא", "תוספות יום טוב"],
    };
    for (const name of (byCorpus[corpus ?? ""] ?? ["רש״י", "רמב״ן", "תוספות"]).filter((n) => !he.includes(n))) out.push(`מה אומר ${name} על ${place}`);
    if (corpus === "TANAKH" && /^(Genesis|Exodus|Leviticus|Numbers|Deuteronomy)\./.test(ref.urlRef)) out.push(`תרגום אונקלוס על ${place}`);
    if (corpus === "BAVLI" || corpus === "MISHNAH") out.push(`מחלוקות ב${ref.heRef.replace(/\s+[א-ת"״׳]+(\s+ע["״][אב])?$/, "")}`);
  }
  if (commentators.length === 1 && !ref) {
    const other = commentators[0].he === "רש״י" ? "רמב״ן" : "רש״י";
    out.push(`${commentators[0].he} ו${other}`);
    out.push(`מתי חי ${commentators[0].he}`);
  }
  for (const s of ans.sections) {
    if (s.kind === "word") out.push(`כמה פעמים מופיעה המילה ${s.word} בתנ״ך`);
    else if (s.kind === "commentator" && s.disputes > 0) out.push(`מחלוקות של ${s.he}`);
    else if (s.kind === "daily" && /דף/.test(s.label)) out.push("מה הדף היומי מחר");
    else if (s.kind === "disputes" && s.items[0]) out.push(`להלכה: ${s.items[0].topic}`);
  }
  const topic = ans.sections.find((s) => s.kind === "topic");
  if (topic && topic.kind === "topic") out.push(`מחלוקת ${topic.topic.titleHe}`);
  if (!ref && !commentators.length && topicText && !topic) out.push(`${topicText} ברמב״ם`);
  return [...new Set(out)].filter((x) => askNorm(x) !== askNorm(ans.q)).slice(0, 5);
}

export function studyLink(urlRef: string, segment?: number | null): string {
  return segment ? studyHref(`${urlRef}.${segment}`) : studyHref(urlRef);
}
