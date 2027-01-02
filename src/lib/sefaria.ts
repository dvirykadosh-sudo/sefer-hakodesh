// לקוח Sefaria: לוח לימוד יומי, טקסטים ומפרשים.
// ללא תלות ב-Next.js — משמש גם את סקריפט ה-CLI.
//
// ארכיטקטורה (נבדקה מול ה-API החי):
//   1. טקסט המקור + תרגום: /api/texts/{ref}?context=0          — מהיר וקטן.
//   2. כל הקישורים:        /api/links/{ref}?with_text=0         — מטא-דאטה בלבד: מפרשים, תרגומים, ומקבילות (הלכה, תלמוד, מדרש...).
//      (הבקשה המקורית texts?commentary=1 שוקלת מגה-בייטים ונכשלת ב-504 בפרקים עמוסים כמו בראשית א.)
//   3. טקסטי הפירושים:
//      - מפרש עם הרבה פירושים בפרק: /api/v3/texts/{Rashi on Genesis 1}?version=hebrew — כל הפרק בבקשה אחת;
//      - השאר: /api/bulktext/{ref1|ref2|...} לפי ה-sourceRef המדויק, במנות מקבילות.
//      המפרשים המרכזיים נטענים מראש (בזרימה — הטקסט מוצג לפני שהם מגיעים); שאר המפרשים לפי דרישה.
//   מטמון: זיכרון התהליך + טבלת SefariaCache במסד (טרי 14 יום; ישן מוגש כש-Sefaria לא זמינה).
import { classifyCommentator, type Era } from "./commentators";
import { parseUrlRef, sefariaRefToUrl, toHebrewNumeral } from "./refs";
import { BOOKS, type Corpus } from "./catalog";
import { SEFARIA_BASE, sanitizeHtml, splitDibur, stripHtml } from "./text-utils";
import { PROTECTED_COMMENTATORS, isProtectedRef, openMishnah, withOpenHebrew } from "./protected-texts";
import { isOpenLicense, type VersionInfo, type VersionSegment } from "./versions";

export { SEFARIA_BASE, sanitizeHtml, splitDibur, stripHtml, sefariaSiteUrl } from "./text-utils";

const TIMEOUT_MS = 25000;
/** אורך מרבי של רשימת refs מקודדת בבקשת bulktext אחת (נבדק: 3200 עובר, 3700 מחזיר 502) */
const BULK_URL_BUDGET = 3000;
const BULK_CONCURRENCY = 4;
/** מספר מרבי של בקשות מקבילות ל-Sefaria מכל התהליך (Sefaria מגבילה קצב ומחזירה 429) */
const MAX_IN_FLIGHT = 4;
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
/** כמה זמן תשובה במטמון הקבוע נחשבת טרייה (הלוח היומי מתחלף — חצי שעה) */
const freshForMs = (url: string) => (url.includes("/api/calendars") ? 30 * 60 * 1000 : 14 * 24 * 60 * 60 * 1000);
/**
 * מפרש שרשימת הפירושים שלו ארוכה מזה (בתווי כתובת) נשלף בבקשת v3 אחת לכל הפרק. הקצרים מתאחדים
 * לבקשות bulktext משותפות: Sefaria מגבילה את מספר הבקשות, וכל 429 עולה בהמתנה של 10 שניות.
 */
const V3_MIN_CHARS = 2400;
/** המפרשים הראשונים ברשימה (רש״י תחילה) נשלפים תמיד לבד: v3 עונה בחלקיק שנייה, bulktext בכמה שניות */
const V3_FIRST = 4;
const V3_MIN_REFS = 5;

/** הודעה מפורטת לפי קוד השגיאה: מה קרה, ומה אפשר לעשות */
export function sefariaStatusMessage(status: number): string {
  if (status === 404) return "המקור לא נמצא ב-Sefaria (404). ייתכן שמראה המקום לא קיים — בדקו את האיות או בחרו פרק אחר.";
  if (status === 400) return "Sefaria לא הבינה את הבקשה (400). נסו מראה מקום אחר.";
  if (status === 403) return "Sefaria חסמה את הגישה (403). נסו שוב בעוד כמה דקות.";
  if (status === 408 || status === 504) return `Sefaria לא הגיבה בזמן (${status}). הפרק כבד — נסו שוב, או עברו לקטע קטן יותר.`;
  if (status >= 500) return `השרת של Sefaria מתקשה כרגע (${status}). זה זמני — נסו שוב בעוד רגע.`;
  return `Sefaria החזירה שגיאה ${status}`;
}

export class SefariaError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "SefariaError";
  }
}

// ---------------------------------------------------------------------------
// HTTP + מטמון + הקלטה לבדיקות
// ---------------------------------------------------------------------------

function isMock(): boolean {
  return process.env.SEFARIA_MOCK === "1";
}
function isRecord(): boolean {
  return process.env.SEFARIA_RECORD === "1";
}

async function fixturePath(url: string): Promise<string> {
  const path = await import("node:path");
  const { createHash } = await import("node:crypto");
  const key = createHash("sha1").update(url).digest("hex").slice(0, 16);
  return path.join(process.cwd(), "fixtures", "http", `${key}.json`);
}

/** אחרי 429 כל הבקשות ממתינות יחד עד הזמן ש-Sefaria ביקשה, במקום שכל אחת תיתקל במגבלה בעצמה */
let coolUntil = 0;
let inFlight = 0;
const waiters: (() => void)[] = [];
async function acquire(): Promise<void> {
  if (inFlight < MAX_IN_FLIGHT) {
    inFlight++;
    return;
  }
  await new Promise<void>((r) => waiters.push(r));
}
function release(): void {
  const next = waiters.shift();
  if (next) next();
  else inFlight--;
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface PersistentStore {
  get(key: string): Promise<{ value: string; fetchedAt: Date } | null>;
  set(key: string, value: string): Promise<void>;
}
let storePromise: Promise<PersistentStore | null> | null = null;

/** מטמון קבוע במסד (Prisma). אם המסד לא זמין — ממשיכים בלעדיו בשקט. */
function persistentStore(): Promise<PersistentStore | null> {
  if (isMock() || process.env.SEFARIA_PERSIST === "0" || typeof window !== "undefined") return Promise.resolve(null);
  storePromise ??= import("./db")
    .then(({ prisma }): PersistentStore => ({
      get: (key) => prisma.sefariaCache.findUnique({ where: { key } }).catch(() => null),
      set: (key, value) =>
        prisma.sefariaCache
          .upsert({ where: { key }, create: { key, value }, update: { value, fetchedAt: new Date() } })
          .then(() => undefined)
          .catch(() => undefined),
    }))
    .catch(() => null);
  return storePromise;
}

async function cacheKey(url: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha1").update(url).digest("hex");
}

const memo = new Map<string, { t: number; v: Promise<unknown> }>();

/** זיכרון מטמון בתהליך (התשובות של links גדולות מדי למטמון של Next) */
function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.t < CACHE_TTL_MS) return hit.v as Promise<T>;
  const v = fn().catch((e) => {
    memo.delete(key);
    throw e;
  });
  memo.set(key, { t: Date.now(), v });
  if (memo.size > 800) memo.delete(memo.keys().next().value!);
  return v;
}

/**
 * GET עם timeout, מגבלת מקביליות, וניסיון חוזר (כולל המתנה מנומסת כש-Sefaria מחזירה 429).
 * `slim` מצמצם את התשובה לפני שמירה במטמון/הקלטה.
 */
async function getJson<T = unknown>(url: string, slim?: (raw: unknown) => T, retries = 3): Promise<T> {
  if (isMock()) {
    const fs = await import("node:fs/promises");
    try {
      return JSON.parse(await fs.readFile(await fixturePath(url), "utf8")) as T;
    } catch {
      throw new SefariaError(`אין הקלטה עבור ${decodeURIComponent(url).slice(0, 120)} (מצב SEFARIA_MOCK)`, 404);
    }
  }
  return cached(url, async () => {
    const store = await persistentStore();
    const key = store ? await cacheKey(url) : "";
    const saved = store ? await store.get(key) : null;
    if (saved && Date.now() - saved.fetchedAt.getTime() < freshForMs(url)) return JSON.parse(saved.value) as T;
    try {
      const value = await fetchWithRetry(url, slim, retries);
      if (store) await store.set(key, JSON.stringify(value));
      return value;
    } catch (e) {
      // Sefaria לא זמינה — מגישים את העותק האחרון שנשמר, גם אם ישן
      if (saved) return JSON.parse(saved.value) as T;
      throw e;
    }
  });
}

async function fetchWithRetry<T>(url: string, slim: ((raw: unknown) => T) | undefined, retries: number): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    let timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let wait = 0;
    await acquire();
    try {
      const cool = coolUntil - Date.now();
      if (cool > 0) {
        clearTimeout(timer);
        await sleep(cool);
        timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      }
      (globalThis as { sefariaAt?: number }).sefariaAt = Date.now(); // ההכנה מראש ב-instrumentation ממתינה לשקט
      const res = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" }, cache: "no-store" });
      if (res.status === 429) {
        const after = Number(res.headers.get("retry-after"));
        wait = Number.isFinite(after) && after > 0 ? Math.min(after, 30) * 1000 : 1500 * 2 ** attempt;
        coolUntil = Math.max(coolUntil, Date.now() + wait);
        throw new SefariaError("Sefaria עמוסה כרגע (יותר מדי בקשות). נסו שוב בעוד רגע.", 429);
      }
      if (!res.ok) throw new SefariaError(sefariaStatusMessage(res.status), res.status);
      const raw = await res.json();
      const value = (slim ? slim(raw) : raw) as T;
      if (isRecord()) {
        const fs = await import("node:fs/promises");
        const path = await import("node:path");
        const file = await fixturePath(url);
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, JSON.stringify(value));
      }
      return value;
    } catch (e) {
      lastErr = e;
      // 4xx (מלבד 429) אינו זמני — לא מנסים שוב
      if (e instanceof SefariaError && e.status && e.status < 500 && e.status !== 429) break;
      if (!wait) wait = 400 * 2 ** attempt;
    } finally {
      clearTimeout(timer);
      release();
    }
    if (attempt < retries) await sleep(wait);
  }
  if (lastErr instanceof SefariaError) throw lastErr;
  if (lastErr instanceof Error && lastErr.name === "AbortError") throw new SefariaError("תם הזמן לחיבור ל-Sefaria");
  throw new SefariaError("לא ניתן להתחבר ל-Sefaria. בדקו את חיבור האינטרנט.");
}

async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]);
    }
  });
  await Promise.all(workers);
  return out;
}

// ---------------------------------------------------------------------------
// לוח לימוד יומי
// ---------------------------------------------------------------------------

interface RawCalendarItem {
  title?: { en?: string; he?: string };
  displayValue?: { en?: string; he?: string };
  url?: string;
  ref?: string;
}

export interface DailyItem {
  titleEn: string;
  titleHe: string;
  displayHe: string;
  displayEn: string;
  url: string;
  /** כתובת למסך הלימוד באתר — null אם הספר אינו בספרייה (למשל רמב״ם, שולחן ערוך) */
  studyRef: string | null;
}

export interface DailyLearning {
  dafYomi: DailyItem | null;
  items: DailyItem[];
  date: string;
}

/** כתובת Sefaria ("Arakhin.19", "Genesis.41.1-44.17") -> כתובת לימוד באתר, רק לספרים שבקטלוג */
export function sefariaUrlToStudyRef(url: string): string | null {
  const p = parseUrlRef(url);
  if (!p?.book) return null;
  return p.focus.length ? `${p.base}.${p.focus.join(".")}` : p.base;
}

const DAILY_WANTED = new Set(["Daf Yomi", "Parashat Hashavua", "Daily Mishnah", "Tanakh Yomi", "929", "Yerushalmi Yomi", "Daf a Week", "Daily Rambam", "Daily Rambam (3 Chapters)", "Halakhah Yomit"]);

/** הלימוד היומי. בלי תאריך — היום (לפי ירושלים); עם תאריך — הלוח של אותו יום */
export async function getDailyLearning(date?: Date): Promise<DailyLearning> {
  const when = date ? `&year=${date.getFullYear()}&month=${date.getMonth() + 1}&day=${date.getDate()}` : "";
  const raw = await getJson<{ date?: string; calendar_items?: RawCalendarItem[] }>(`${SEFARIA_BASE}/api/calendars?timezone=Asia/Jerusalem${when}`);
  const items: DailyItem[] = (raw.calendar_items ?? [])
    .filter((i) => i.title?.en && DAILY_WANTED.has(i.title.en) && i.url)
    .map((i) => ({
      titleEn: i.title!.en!,
      titleHe: i.title?.he ?? i.title!.en!,
      displayHe: i.displayValue?.he ?? i.displayValue?.en ?? "",
      displayEn: i.displayValue?.en ?? "",
      url: i.url!,
      studyRef: sefariaUrlToStudyRef(i.url!),
    }))
    .filter((i) => i.studyRef !== null);
  return {
    dafYomi: items.find((i) => i.titleEn === "Daf Yomi") ?? null,
    items,
    date: raw.date ?? new Date().toISOString().slice(0, 10),
  };
}

export interface WeekReading {
  parasha: string;
  haftarah: { he: string; studyRef: string | null; sephardi: boolean } | null;
}

/** פרשת השבוע וההפטרה לפי הקריאה בארץ ישראל ומנהג הספרדים */
export async function getWeekReading(): Promise<WeekReading> {
  const raw = await getJson<{ calendar_items?: RawCalendarItem[] }>(`${SEFARIA_BASE}/api/calendars?timezone=Asia/Jerusalem&diaspora=0&custom=sephardi`);
  const find = (en: string) => raw.calendar_items?.find((i) => i.title?.en === en || i.title?.en?.startsWith(`${en} (`));
  const h = find("Haftarah");
  return {
    parasha: find("Parashat Hashavua")?.displayValue?.he ?? "",
    haftarah: h?.displayValue?.he && h.url ? { he: h.displayValue.he, studyRef: sefariaUrlToStudyRef(h.url), sephardi: /\(ס\)/.test(h.title?.he ?? "") } : null,
  };
}

// ---------------------------------------------------------------------------
// טיפוסים
// ---------------------------------------------------------------------------

export interface RawText {
  ref?: string;
  heRef?: string;
  book?: string;
  heTitle?: string;
  categories?: string[];
  he?: unknown;
  text?: unknown;
  next?: string | null;
  prev?: string | null;
  error?: string;
}

/** קישור מצומצם (מתוך /api/links) */
export interface LinkMeta {
  sourceRef: string;
  sourceHeRef: string;
  anchorRef: string;
  /** collectiveTitle.en (למפרשים) */
  en: string;
  he: string;
  /** שם החיבור ב-Sefaria (index_title), למשל "Rashi on Genesis" */
  index: string;
  category: string;
  year: number | null;
}

export interface SourceSegment {
  n: number;
  ref: string;
  path: number[];
  label: string;
  html: string;
  /** תרגום אנגלי (אם קיים ב-Sefaria) */
  en?: string;
}

export interface CommentEntry {
  id: string;
  commentatorEn: string;
  commentatorHe: string;
  era: Era;
  order: number;
  sourceRef: string;
  sourceHeRef: string;
  dibur: string | null;
  bodyHtml: string;
  plain: string;
}

export interface CommentatorGroup {
  en: string;
  he: string;
  era: Era;
  order: number;
  comments: CommentEntry[];
}

/** מפרש שעדיין לא נטען לקטע (נטען לפי דרישה) */
export interface PendingGroup {
  en: string;
  he: string;
  era: Era;
  order: number;
  refs: { sourceRef: string; sourceHeRef: string }[];
}

export interface CommentatorSummary {
  en: string;
  he: string;
  era: Era;
  order: number;
  count: number;
  primary: boolean;
  /** שם חיבור לדוגמה (לשליפת פרופיל המחבר) */
  index: string;
  /** שנת החיבור לפי Sefaria (compDate), כשידועה */
  year?: number | null;
}

/** החלק המהיר: טקסט, תרגום, ורשימות המפרשים והקשרים (בלי טקסטי הפירושים) */
export interface StudyBase {
  ref: string;
  heRef: string;
  urlRef: string;
  title: string;
  heTitle: string;
  corpus: Corpus | null;
  isTalmud: boolean;
  segments: SourceSegment[];
  /** מפרשים נוספים לכל קטע, לטעינה לפי דרישה */
  pending: Record<number, PendingGroup[]>;
  commentators: CommentatorSummary[];
  /** מספר המקבילות (הלכה, תלמוד, מדרש...) לכל קטע */
  connectionCounts: Record<number, number>;
  next: string | null;
  prev: string | null;
  hasEnglish: boolean;
  /** מספר הפירושים שנטענים מראש (לשלד בזמן הטעינה) */
  eagerCount: number;
}

/** מה שנגזר מרשימת הקישורים, שלפעמים איטית בהרבה מהטקסט */
export type StudyLinks = Pick<StudyBase, "pending" | "commentators" | "connectionCounts" | "eagerCount">;

/** החלק האיטי: טקסטי המפרשים המרכזיים */
export interface CommentaryData {
  commentary: Record<number, CommentatorGroup[]>;
  /** אזהרה למשתמש (למשל אם חלק מהפירושים לא נטענו) */
  warning?: string;
  /** refs שלא נטענו בגלל עומס/רשת */
  failedRefs?: string[];
  /** חלק מהפירושים עוד בדרך */
  partial?: boolean;
  /** רשימת המפרשים, כשהטקסט הוצג לפניה */
  links?: StudyLinks;
}

/** הפירושים בשני גלים: מה שהגיע עד המועד, ואחר כך רק מה שהתעכב (null כשהכול הגיע בגל הראשון) */
export interface CommentaryStream {
  first: Promise<CommentaryData>;
  late: Promise<CommentaryData | null>;
}

export type StudyText = StudyBase & CommentaryData;

// ---------------------------------------------------------------------------
// עיבוד
// ---------------------------------------------------------------------------

function flatten(value: unknown, path: number[], out: { path: number[]; text: string }[]): void {
  if (typeof value === "string") {
    if (value.trim()) out.push({ path, text: value });
    return;
  }
  if (Array.isArray(value)) value.forEach((v, i) => flatten(v, [...path, i + 1], out));
}

function corpusFromCategories(categories: string[] | undefined): Corpus | null {
  const c = categories ?? [];
  if (c.includes("Tanakh")) return "TANAKH";
  if (c.includes("Bavli")) return "BAVLI";
  if (c.includes("Yerushalmi")) return "YERUSHALMI";
  if (c.includes("Tosefta")) return "TOSEFTA";
  if (c.includes("Mishnah")) return "MISHNAH";
  if (c.includes("Halakhah")) return "HALAKHA";
  if (c.includes("Midrash")) return "MIDRASH";
  if (c.includes("Musar") || c.includes("Jewish Thought") || c.includes("Kabbalah")) return "MACHSHAVA";
  return null;
}

function rangeStart(ref: string): string {
  const dash = ref.indexOf("-");
  return dash === -1 ? ref : ref.slice(0, dash);
}

/** טקסט המקור -> קטעים ממוספרים (עם תרגום אנגלי לפי אותו מבנה) */
export function buildSegments(raw: RawText, requestedUrlRef: string) {
  if (raw.error) throw new SefariaError(raw.error, 404);
  const ref = raw.ref ?? requestedUrlRef.replace(/_/g, " ");
  const parsed = parseUrlRef(requestedUrlRef);
  const corpus = parsed?.book?.corpus ?? corpusFromCategories(raw.categories);
  const isTalmud = corpus === "BAVLI";
  const flat: { path: number[]; text: string }[] = [];
  if (typeof raw.he === "string") flat.push({ path: [], text: raw.he });
  else flatten(raw.he, [], flat);
  const enFlat: { path: number[]; text: string }[] = [];
  if (typeof raw.text === "string") enFlat.push({ path: [], text: raw.text });
  else flatten(raw.text, [], enFlat);
  const enByPath = new Map(enFlat.map((e) => [e.path.join(":"), e.text]));
  const segments: SourceSegment[] = flat.map((f, i) => {
    const path = f.path.length ? f.path : [i + 1];
    const en = enByPath.get(f.path.join(":"));
    return {
      n: i + 1,
      ref: f.path.length ? `${ref}:${f.path.join(":")}` : ref,
      path,
      label: isTalmud ? String(path.join(":")) : path.map((n) => toHebrewNumeral(n)).join(":"),
      html: sanitizeHtml(f.text),
      ...(en && stripHtml(en) ? { en: sanitizeHtml(en) } : {}),
    };
  });
  return { ref, parsed, corpus, isTalmud, segments };
}

/** פונקציה שממפה anchorRef לקטע */
export function anchorResolver(ref: string, segments: SourceSegment[]): (anchor: string) => number | null {
  const byRef = new Map(segments.map((s) => [s.ref, s.n]));
  const byPath = new Map(segments.map((s) => [s.path.join(":"), s.n]));
  return (anchor: string) => {
    const a = rangeStart(anchor);
    const direct = byRef.get(a);
    if (direct) return direct;
    if (a.startsWith(ref + ":")) {
      // עוגן עמוק מהקטע (למשל ירושלמי 1:2:3 כשהקטע הוא 1:2) — עולים עד שמוצאים
      for (let s = a.slice(ref.length + 1); s; s = s.includes(":") ? s.slice(0, s.lastIndexOf(":")) : "") {
        const hit = byPath.get(s);
        if (hit) return hit;
      }
    }
    return null;
  };
}

/** קטגוריות של מקבילות שמוצגות בלשונית "קשרים" */
export const CONNECTION_LABELS: Record<string, string> = {
  Halakhah: "הלכה",
  Talmud: "תלמוד",
  Mishnah: "משנה",
  Tosefta: "תוספתא",
  Tanakh: "תנ״ך",
  Midrash: "מדרש",
  Responsa: "שו״ת",
  "Jewish Thought": "מחשבה",
  Musar: "מוסר",
  Chasidut: "חסידות",
  Kabbalah: "קבלה",
  Liturgy: "תפילה",
};
const COMMENTARY_CATEGORIES = new Set(["Commentary", "Targum"]);

function slimLinks(raw: unknown): LinkMeta[] {
  if (!Array.isArray(raw)) return [];
  const out: LinkMeta[] = [];
  for (const l of raw as Record<string, unknown>[]) {
    const category = l.category as string | undefined;
    if (!category || (!COMMENTARY_CATEGORIES.has(category) && !CONNECTION_LABELS[category])) continue;
    const ct = (l.collectiveTitle ?? {}) as { en?: string; he?: string };
    const sourceRef = (l.sourceRef ?? l.ref) as string | undefined;
    const anchorRef = l.anchorRef as string | undefined;
    if (!sourceRef || !anchorRef) continue;
    const comp = l.compDate as number[] | undefined;
    const index = (l.index_title as string) ?? "";
    out.push({
      sourceRef,
      sourceHeRef: (l.sourceHeRef as string) ?? sourceRef,
      anchorRef,
      en: ct.en ?? index ?? "Commentary",
      he: ct.he ?? ct.en ?? "",
      index,
      category,
      year: Array.isArray(comp) && typeof comp[0] === "number" ? comp[0] : null,
    });
  }
  return out;
}

/** כל הקישורים הרלוונטיים של פרק/עמוד (מפרשים + מקבילות) */
export async function getLinks(urlRef: string): Promise<LinkMeta[]> {
  const links = await getJson(`${SEFARIA_BASE}/api/links/${encodeURIComponent(urlRef)}?with_text=0`, slimLinks);
  return links.filter((l) => !PROTECTED_COMMENTATORS.has(l.en) && !isProtectedRef(l.sourceRef));
}

/** רק מפרשים ותרגומים */
export async function getCommentaryLinks(urlRef: string): Promise<LinkMeta[]> {
  return (await getLinks(urlRef)).filter((l) => COMMENTARY_CATEGORIES.has(l.category));
}

function joinHe(v: unknown): string {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) {
    const flat: { path: number[]; text: string }[] = [];
    flatten(v, [], flat);
    return flat.map((f) => f.text).join(" ");
  }
  return "";
}

function slimBulk(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw as Record<string, { he?: unknown; error?: string }>)) {
      if (v && !v.error) out[k] = joinHe(v.he);
    }
  }
  return out;
}

export interface BulkResult {
  texts: Record<string, string>;
  /** refs שלא נטענו בגלל שגיאת רשת/עומס (לא כאלה שפשוט אין להם טקסט עברי) */
  failed: string[];
}

async function bulkChunk(refs: string[]): Promise<BulkResult> {
  const url = `${SEFARIA_BASE}/api/bulktext/${refs.map((r) => encodeURIComponent(r)).join("|")}`;
  try {
    return { texts: await getJson(url, slimBulk), failed: [] };
  } catch (e) {
    // שגיאת שרת על מנה שלמה נגרמת לפעמים מ-ref אחד בעייתי — מפצלים לחצאים כדי לבודד אותו.
    // עומס (429) או ניתוק אינם תלויים בתוכן — לא מפצלים (זה רק היה מגדיל את העומס).
    const status = e instanceof SefariaError ? e.status : undefined;
    if (refs.length === 1 || !status || status === 429) return { texts: {}, failed: refs };
    const mid = Math.ceil(refs.length / 2);
    const [a, b] = await Promise.all([bulkChunk(refs.slice(0, mid)), bulkChunk(refs.slice(mid))]);
    return { texts: { ...a.texts, ...b.texts }, failed: [...a.failed, ...b.failed] };
  }
}

const QUICK_WAVE_MS = 250;
const QUICK_WAVE_SHARE = 0.6;

/** ממלא את הפירושים ששמורים אצלנו, ומחזיר את אלה שצריך להביא מ-Sefaria */
async function fromStore(refs: string[], texts: Record<string, string>): Promise<string[]> {
  if (isMock() || isRecord() || process.env.SEFARIA_LOCAL === "0" || typeof window !== "undefined") return refs;
  const { localComment } = await import("./comment-store");
  return refs.filter((r) => {
    const he = joinHe(localComment(r));
    if (!he.trim()) return true;
    texts[r] = he;
    return false;
  });
}

/** טקסטים עבריים לפי refs מדויקים, במנות מקבילות */
export async function bulkText(refs: string[], texts: Record<string, string> = {}): Promise<BulkResult> {
  const unique = await fromStore([...new Set(refs)], texts);
  const chunks: string[][] = [];
  let cur: string[] = [];
  let len = 0;
  for (const r of unique) {
    const l = encodeURIComponent(r).length + 1;
    if (cur.length && len + l > BULK_URL_BUDGET) {
      chunks.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(r);
    len += l;
  }
  if (cur.length) chunks.push(cur);
  const failed = await pool(chunks, BULK_CONCURRENCY, async (chunk) => {
    const part = await bulkChunk(chunk);
    Object.assign(texts, part.texts);
    return part.failed;
  });
  return { texts, failed: failed.flat() };
}

/** "Rashi on Genesis 1:3:2" -> { chapter: "Rashi on Genesis 1", path: [3, 2] } (בלי טווחים) */
export function splitCommentRef(ref: string): { chapter: string; path: number[] } | null {
  const m = /^(.+ \d+[ab]?)((?::\d+)+)$/.exec(ref);
  if (!m) return null;
  return { chapter: m[1], path: m[2].slice(1).split(":").map(Number) };
}

function slimV3(raw: unknown): unknown {
  const v = (raw as { versions?: { text?: unknown }[] })?.versions?.[0]?.text;
  return v ?? null;
}

/**
 * טקסטים לפי refs, ביעילות. `texts` מתמלא תוך כדי הטעינה, כך שאפשר להציג את מה שכבר הגיע: מפרש עם הרבה פירושים בפרק נשלף בבקשת v3 אחת לכל הפרק
 * (פני משה על פרק בירושלמי = מאות פירושים), והשאר דרך bulktext.
 */
export async function fetchTexts(refs: string[], texts: Record<string, string> = {}): Promise<BulkResult> {
  const unique = await fromStore([...new Set(refs)], texts);
  const byChapter = new Map<string, { ref: string; path: number[] }[]>();
  const rest: string[] = [];
  for (const r of unique) {
    if (isProtectedRef(r)) continue;
    if (/^(Mishnah[ _]|Pirkei[ _]Avot)/.test(r)) {
      const he = await openMishnah(r);
      if (he) texts[r] = sanitizeHtml([he].flat().join(" "));
      continue;
    }
    const sp = splitCommentRef(r);
    if (!sp) {
      rest.push(r);
      continue;
    }
    const list = byChapter.get(sp.chapter) ?? [];
    list.push({ ref: r, path: sp.path });
    byChapter.set(sp.chapter, list);
  }
  const big: [string, { ref: string; path: number[] }[]][] = [];
  for (const [chapter, l] of byChapter) {
    if ((big.length < V3_FIRST && l.length >= V3_MIN_REFS) || l.reduce((n, x) => n + encodeURIComponent(x.ref).length + 1, 0) > V3_MIN_CHARS) big.push([chapter, l]);
    else rest.push(...l.map((x) => x.ref));
  }

  const single = pool(big, BULK_CONCURRENCY, async ([chapter, list]) => {
    try {
      const tree = await getJson(`${SEFARIA_BASE}/api/v3/texts/${encodeURIComponent(chapter)}?version=hebrew`, slimV3);
      const missing: string[] = [];
      for (const { ref, path } of list) {
        let node: unknown = tree;
        for (const p of path) node = Array.isArray(node) ? node[p - 1] : undefined;
        const he = joinHe(node);
        if (he.trim()) texts[ref] = he;
        else missing.push(ref); // לא נמצא במבנה — מנסים דרך bulktext
      }
      return missing;
    } catch {
      return list.map((x) => x.ref);
    }
  });
  const small = bulkText(rest, texts); // אחרי הבודדים, כדי שהמפרשים הראשיים יתפסו את התור
  const again = await bulkText((await single).flat(), texts);
  return { texts, failed: [...(await small).failed, ...again.failed] };
}

function toEntry(link: LinkMeta, info: ReturnType<typeof classifyCommentator>, rawHe: string, sourceHtml: string): CommentEntry | null {
  const html = sanitizeHtml(rawHe);
  const plain = stripHtml(html);
  if (!plain) return null;
  const { dibur, body } = splitDibur(html, info.en, sourceHtml);
  return {
    id: link.sourceRef,
    commentatorEn: info.en,
    commentatorHe: info.he,
    era: info.era,
    order: info.order,
    sourceRef: link.sourceRef,
    sourceHeRef: link.sourceHeRef,
    dibur,
    bodyHtml: body,
    plain,
  };
}

/** סדר טבעי של refs ("...2a:1:10" אחרי "...2a:1:9") */
function refCompare(a: string, b: string): number {
  return a.localeCompare(b, "en", { numeric: true });
}

function sortGroups<G extends { order: number; he: string }>(groups: G[]): G[] {
  return groups.sort((a, b) => a.order - b.order || a.he.localeCompare(b.he, "he"));
}

export interface Assignment {
  n: number;
  link: LinkMeta;
  info: ReturnType<typeof classifyCommentator>;
}

/** קיבוץ קישורי המפרשים לפי קטע ומפרש */
export function assignLinks(links: LinkMeta[], resolve: (a: string) => number | null): Assignment[] {
  const seen = new Set<string>();
  const out: Assignment[] = [];
  for (const link of links) {
    if (!COMMENTARY_CATEGORIES.has(link.category)) continue;
    const n = resolve(link.anchorRef);
    if (!n) continue;
    const key = `${n}|${link.sourceRef}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ n, link, info: classifyCommentator(link.en, link.he, link.category, link.year) });
  }
  return out;
}

/** בונה קבוצות מפרשים מקישורים + טקסטים */
export function buildGroups(assignments: Assignment[], texts: Record<string, string>, segments: SourceSegment[]): Record<number, CommentatorGroup[]> {
  const commentary: Record<number, CommentatorGroup[]> = {};
  for (const a of assignments) {
    const he = texts[a.link.sourceRef];
    if (he === undefined) continue;
    // הקטע ושכניו — גבולות הקטעים ב-Sefaria לא תמיד חופפים לגבולות הדיבור
    const around = [segments[a.n - 2]?.html, segments[a.n - 1]?.html, segments[a.n]?.html].filter(Boolean).join(" ");
    const entry = toEntry(a.link, a.info, he, around);
    if (!entry) continue;
    const groups = (commentary[a.n] ??= []);
    let g = groups.find((x) => x.en === a.info.en);
    if (!g) groups.push((g = { en: a.info.en, he: a.info.he, era: a.info.era, order: a.info.order, comments: [] }));
    g.comments.push(entry);
  }
  for (const groups of Object.values(commentary)) {
    sortGroups(groups);
    for (const g of groups) g.comments.sort((x, y) => refCompare(x.sourceRef, y.sourceRef));
  }
  return commentary;
}

// ---------------------------------------------------------------------------
// API ציבורי
// ---------------------------------------------------------------------------

export async function getRawText(urlRef: string): Promise<RawText> {
  if (isProtectedRef(urlRef)) throw new Error("הטקסט אינו זמין מטעמי רישיון");
  try {
    return await withOpenHebrew(urlRef, await getJson<RawText>(`${SEFARIA_BASE}/api/texts/${encodeURIComponent(urlRef)}?context=0&pad=0`, slimRawText));
  } catch (e) {
    // כש-Sefaria אינה זמינה: פרקי התנ״ך מוגשים מהעותק ששמור אצלנו, בלי התרגום לאנגלית
    const saved = await savedChapter(urlRef);
    if (saved) return saved;
    throw e;
  }
}
async function savedChapter(urlRef: string): Promise<RawText | null> {
  const m = /^([A-Za-z_]+)\.(\d+)$/.exec(urlRef);
  const book = m && BOOKS.find((b) => b.corpus === "TANAKH" && b.en === m[1].replace(/_/g, " "));
  if (!m || !book) return null;
  const { localChapter } = await import("./tanakh-local"), n = Number(m[2]), he = localChapter(book.en, n);
  if (!he) return null;
  return { ref: `${book.en} ${n}`, heRef: `${book.he} ${toHebrewNumeral(n)}`, book: book.en, heTitle: book.he, categories: ["Tanakh"], he, text: [], next: n < (book.chapters ?? 0) ? `${book.en} ${n + 1}` : null, prev: n > 1 ? `${book.en} ${n - 1}` : null };
}

export interface Scan {
  title: string;
  page: string;
  image: string;
  source: string | null;
  credit: string | null;
}

/** צילומי דפוסים וכתבי יד של פרק/עמוד (רק כתובות של Sefaria) */
export async function getScans(urlRef: string): Promise<Scan[]> {
  return getJson<Scan[]>(`${SEFARIA_BASE}/api/manuscripts/${encodeURIComponent(urlRef)}`, slimScans);
}
export function slimScans(raw: unknown): Scan[] {
  if (!Array.isArray(raw)) return [];
  const https = (u: unknown): string | null => (typeof u === "string" && /^https?:\/\//.test(u) ? u : null);
  return raw.slice(0, 40).flatMap((x: { page_id?: string; image_url?: string; manuscript?: { title?: string; he_title?: string; source?: string; description?: string } }) => {
    const image = https(x.image_url);
    if (!image || !image.startsWith("https://manuscripts.sefaria.org/")) return [];
    return [{ title: x.manuscript?.he_title || x.manuscript?.title || "סריקה", page: x.page_id ?? "", image, source: https(x.manuscript?.source), credit: x.manuscript?.description || null }];
  });
}

/** שומרים רק את השדות שבשימוש (התשובה המלאה כוללת עשרות שדות מטא-דאטה) */
function slimRawText(raw: unknown): RawText {
  const r = (raw ?? {}) as RawText & Record<string, unknown>;
  return { ref: r.ref, heRef: r.heRef, book: r.book, heTitle: r.heTitle, categories: r.categories, he: r.he, text: r.text, next: r.next, prev: r.prev, error: r.error };
}

export interface StudyOptions {
  /** לטעון מראש את כל המפרשים (סקריפטים ובדיקות) */
  loadAll?: boolean;
  /** מפרשים נוספים לטעינה מראש (למשל המצוטטים במפת המחלוקות) */
  alsoLoad?: string[];
  /** כמה לחכות לרשימת המפרשים אחרי שהטקסט הגיע. בלי ערך: מחכים עד הסוף */
  linksWaitMs?: number;
}

/**
 * שלב 1 (מהיר): טקסט + קישורים. מחזיר גם פונקציה לשלב 2 (טקסטי המפרשים המרכזיים),
 * כך שמסך הלימוד מציג את הטקסט מיד והמפרשים זורמים פנימה.
 */
export async function getStudyBase(urlRef: string, options: StudyOptions = {}): Promise<{ base: StudyBase; loadCommentary: () => Promise<CommentaryData>; streamCommentary: (ms: number) => CommentaryStream }> {
  const also = new Set(options.alsoLoad ?? []);
  const eager = (a: Assignment) => options.loadAll || a.info.primary || also.has(a.info.en);
  const linksDone = getLinks(urlRef).then(
    (v) => ({ ok: true, v }),
    () => ({ ok: false, v: [] as LinkMeta[] }),
  );
  const raw = await getRawText(urlRef);
  const { ref, parsed, corpus, isTalmud, segments } = buildSegments(raw, urlRef);
  const resolve = anchorResolver(ref, segments);

  const build = ({ ok, v: links }: { ok: boolean; v: LinkMeta[] }) => {
    const assignments = assignLinks(links, resolve);
    // המפרשים הראשיים קודם, כדי שיגיעו ראשונים
    const eagerList = assignments.filter(eager).sort((a, b) => a.info.order - b.info.order);

    const pending: Record<number, PendingGroup[]> = {};
    for (const a of assignments) {
      if (eager(a)) continue;
      const groups = (pending[a.n] ??= []);
      let g = groups.find((x) => x.en === a.info.en);
      if (!g) groups.push((g = { en: a.info.en, he: a.info.he, era: a.info.era, order: a.info.order, refs: [] }));
      g.refs.push({ sourceRef: a.link.sourceRef, sourceHeRef: a.link.sourceHeRef });
    }
    for (const groups of Object.values(pending)) {
      sortGroups(groups);
      for (const g of groups) g.refs.sort((x, y) => refCompare(x.sourceRef, y.sourceRef));
    }

    const summary = new Map<string, CommentatorSummary>();
    for (const a of assignments) {
      const s = summary.get(a.info.en);
      if (s) s.count++;
      else summary.set(a.info.en, { en: a.info.en, he: a.info.he, era: a.info.era, order: a.info.order, count: 1, primary: a.info.primary, index: a.link.index, year: a.link.year });
    }

    const connectionCounts: Record<number, number> = {};
    const seenConn = new Set<string>();
    for (const l of links) {
      if (COMMENTARY_CATEGORIES.has(l.category)) continue;
      const n = resolve(l.anchorRef);
      if (!n || seenConn.has(`${n}|${l.sourceRef}`)) continue;
      seenConn.add(`${n}|${l.sourceRef}`);
      connectionCounts[n] = (connectionCounts[n] ?? 0) + 1;
    }

    return { ok, eagerList, info: { pending, commentators: sortGroups([...summary.values()]), connectionCounts, eagerCount: eagerList.length } satisfies StudyLinks };
  };

  const wait = options.linksWaitMs;
  const linksNow = wait === undefined ? await linksDone : await Promise.race([linksDone, sleep(wait).then(() => null)]);
  const built = linksNow && build(linksNow);
  const ready = built ? Promise.resolve(built) : linksDone.then(build);

  const base: StudyBase = {
    ref,
    heRef: raw.heRef ?? ref,
    urlRef: parsed?.base ?? urlRef,
    title: parsed?.book?.en ?? raw.book ?? ref,
    heTitle: parsed?.book?.he ?? raw.heTitle ?? ref,
    corpus,
    isTalmud,
    segments,
    ...(built?.info ?? { pending: {}, commentators: [], connectionCounts: {}, eagerCount: 0 }),
    next: raw.next ? sefariaRefToUrl(raw.next) : null,
    prev: raw.prev ? sefariaRefToUrl(raw.prev) : null,
    hasEnglish: segments.some((s) => s.en),
  };

  const refsOf = (list: Assignment[]) => list.map((a) => a.link.sourceRef);
  const notes = (ok: boolean, failed: string[]): Pick<CommentaryData, "warning" | "failedRefs"> => {
    let warning: string | undefined;
    if (!ok) warning = "רשימת המפרשים לא נטענה כרגע מ-Sefaria. הטקסט מוצג במלואו; נסו לרענן כדי לטעון את המפרשים.";
    if (failed.length) warning = `${failed.length === 1 ? "פירוש אחד לא נטען" : `${failed.length} פירושים לא נטענו`} כרגע מ-Sefaria (עומס זמני). נסו לרענן את הדף בעוד רגע.`;
    return { warning, failedRefs: failed };
  };
  const loadCommentary = async (): Promise<CommentaryData> => {
    const { ok, eagerList } = await ready;
    const { texts, failed } = await fetchTexts(refsOf(eagerList));
    return { commentary: buildGroups(eagerList, texts, segments), ...notes(ok, failed) };
  };
  const streamCommentary = (ms: number): CommentaryStream => {
    const started = ready.then(({ ok, eagerList, info }) => {
      const refs = refsOf(eagerList);
      const texts: Record<string, string> = {};
      const all = fetchTexts(refs, texts);
      // כשרוב הפירושים שמורים אצלנו אין טעם לחכות לשאר: מציגים מיד, והיתר מצטרף בגל השני
      const quick = sleep(QUICK_WAVE_MS).then(() => (Object.keys(texts).length >= new Set(refs).size * QUICK_WAVE_SHARE ? undefined : sleep(ms - QUICK_WAVE_MS)));
      return { ok, eagerList, texts, all, quick, links: built ? {} : { links: info } };
    });
    let shown: Record<string, string> = {};
    const first = started.then(async ({ ok, eagerList, texts, all, quick, links }): Promise<CommentaryData> => {
      const failed = await Promise.race([all.then((r) => r.failed), quick.then(() => null)]);
      shown = { ...texts };
      const commentary = buildGroups(eagerList, shown, segments);
      return failed ? { commentary, ...links, ...notes(ok, failed) } : { commentary, ...links, partial: true };
    });
    const late = first.then(async (f): Promise<CommentaryData | null> => {
      if (!f.partial) return null;
      const { ok, eagerList, texts, all } = await started;
      const { failed } = await all;
      return { commentary: buildGroups(eagerList.filter((x) => shown[x.link.sourceRef] === undefined), texts, segments), ...notes(ok, failed) };
    });
    return { first, late };
  };
  return { base, loadCommentary, streamCommentary };
}

/** הטקסט בלבד, בלי מפרשים וקישורים */
export async function getPageSegments(urlRef: string): Promise<SourceSegment[]> {
  return buildSegments(await getRawText(urlRef), urlRef).segments;
}

/** הכל ביחד (סקריפטים, בדיקות, API) */
export async function getStudyText(urlRef: string, options: StudyOptions = {}): Promise<StudyText> {
  const { base, loadCommentary } = await getStudyBase(urlRef, options);
  return { ...base, ...(await loadCommentary()) };
}

/**
 * טעינת מפרשים נוספים לקטע אחד (לפי דרישה מהדפדפן).
 * מקבל רק refs שמופיעים ברשימת הקישורים של הפרק — לא ניתן לבקש דרכו טקסטים שרירותיים.
 */
export async function getSegmentCommentary(urlRef: string, segment: number, names?: string[]): Promise<CommentatorGroup[]> {
  const [raw, links] = await Promise.all([getRawText(urlRef), getLinks(urlRef)]);
  const { ref, segments } = buildSegments(raw, urlRef);
  const assignments = assignLinks(links, anchorResolver(ref, segments)).filter(
    (a) => a.n === segment && (!names?.length || names.includes(a.info.en)),
  );
  const { texts, failed } = await bulkText(assignments.map((a) => a.link.sourceRef));
  if (failed.length && failed.length === assignments.length) throw new SefariaError("הפירושים לא נטענו כרגע מ-Sefaria. נסו שוב בעוד רגע.", 503);
  return buildGroups(assignments, texts, segments)[segment] ?? [];
}

// ---------------------------------------------------------------------------
// קשרים: הלכה, מקבילות בתלמוד, פסוקים, מדרש (עין משפט, תורה אור, מסורת הש״ס ועוד)
// ---------------------------------------------------------------------------

export interface ConnectionItem {
  ref: string;
  heRef: string;
  /** כתובת לימוד באתר, אם הספר בספרייה */
  studyRef: string | null;
}
export interface ConnectionGroup {
  category: string;
  label: string;
  total: number;
  items: ConnectionItem[];
}

const CONNECTION_ORDER = Object.keys(CONNECTION_LABELS);

export async function getSegmentConnections(urlRef: string, segment: number, perGroup = 40): Promise<ConnectionGroup[]> {
  const [raw, links] = await Promise.all([getRawText(urlRef), getLinks(urlRef)]);
  const { ref, segments } = buildSegments(raw, urlRef);
  const resolve = anchorResolver(ref, segments);
  const groups = new Map<string, ConnectionItem[]>();
  const seen = new Set<string>();
  for (const l of links) {
    if (COMMENTARY_CATEGORIES.has(l.category) || resolve(l.anchorRef) !== segment || seen.has(l.sourceRef)) continue;
    seen.add(l.sourceRef);
    const list = groups.get(l.category) ?? [];
    list.push({ ref: l.sourceRef, heRef: l.sourceHeRef, studyRef: sefariaRefToStudyRef(l.sourceRef) });
    groups.set(l.category, list);
  }
  return [...groups.entries()]
    .sort((a, b) => CONNECTION_ORDER.indexOf(a[0]) - CONNECTION_ORDER.indexOf(b[0]))
    .map(([category, items]) => ({
      category,
      label: CONNECTION_LABELS[category] ?? category,
      total: items.length,
      items: items.sort((x, y) => refCompare(x.ref, y.ref)).slice(0, perGroup),
    }));
}

/** "Mishneh Torah, Sales 20:4" / "Berakhot 2a:6" -> כתובת לימוד באתר (רק לספרים בספרייה) */
export function sefariaRefToStudyRef(ref: string): string | null {
  // "Pirkei Avot 1:1" -> "Pirkei_Avot.1.1" (שומרים על המיקוד בקטע); "Shabbat 21b:5" -> "Shabbat.21b.5"
  const start = rangeStart(ref).trim();
  const dotted = start.replace(/ (\d+[ab]?)((?::\d+)*)$/, (_, sec: string, rest: string) => `.${sec}${rest.replace(/:/g, ".")}`);
  const p = parseUrlRef(dotted !== start ? dotted.replace(/ /g, "_") : (sefariaRefToUrl(start) ?? ""));
  if (!p?.book) return null;
  return p.focus.length ? `${p.base}.${p.focus.join(".")}` : p.base;
}

/** תצוגה מקדימה של מקור מקושר — רק אם הוא באמת מקושר לפרק (לא שער כללי) */
export async function getLinkedPreview(urlRef: string, targetRef: string): Promise<{ ref: string; heRef: string; html: string } | null> {
  const links = await getLinks(urlRef);
  const link = links.find((l) => l.sourceRef === targetRef);
  if (!link) return null;
  const { texts, failed } = await bulkText([targetRef]);
  if (failed.length) throw new SefariaError("Sefaria עמוסה כרגע. נסו שוב בעוד רגע.", 503);
  const he = texts[targetRef];
  return he ? { ref: targetRef, heRef: link.sourceHeRef, html: sanitizeHtml(he) } : null;
}

// ---------------------------------------------------------------------------
// שולי הדף: עין משפט, מסורת הש״ס ותורה אור; וקישורי פירוש (מי מצטט אותו, ומי מפרש אותו)
// ---------------------------------------------------------------------------

interface TypedLink {
  sourceRef: string;
  sourceHeRef: string;
  anchorRef: string;
  category: string;
  type: string;
  en: string;
  he: string;
}

function slimTyped(raw: unknown): TypedLink[] {
  if (!Array.isArray(raw)) return [];
  return (raw as Record<string, unknown>[]).flatMap((l) => {
    const sourceRef = (l.sourceRef ?? l.ref) as string | undefined;
    const anchorRef = l.anchorRef as string | undefined;
    if (!sourceRef || !anchorRef) return [];
    const ct = (l.collectiveTitle ?? {}) as { en?: string; he?: string };
    return [{ sourceRef, sourceHeRef: (l.sourceHeRef as string) || sourceRef, anchorRef, category: (l.category as string) ?? "", type: String(l.type ?? "").toLowerCase(), en: ct.en ?? "", he: ct.he ?? "" }];
  });
}

/** קישורים עם סוג הקישור. כתובת נפרדת מזו של getLinks, כי במטמון שלה הסוג לא נשמר */
const getTypedLinks = (ref: string): Promise<TypedLink[]> => getJson(`${SEFARIA_BASE}/api/links/${encodeURIComponent(ref)}?with_text=0&with_sheet_links=0`, slimTyped);

export type MarginKind = "ein" | "mesorat" | "torah";
export interface MarginNote {
  n: number;
  kind: MarginKind;
  ref: string;
  heRef: string;
  studyRef: string | null;
}

export function marginKind(type: string, category: string): MarginKind | null {
  if (/ein mishpat/.test(type)) return "ein";
  if (/mesorat hashas/.test(type)) return "mesorat";
  if (/torah or/.test(type) || (category === "Tanakh" && /quotation|midrash/.test(type))) return "torah";
  return null;
}

export async function getMargins(urlRef: string): Promise<MarginNote[]> {
  const [raw, links] = await Promise.all([getRawText(urlRef), getTypedLinks(urlRef)]);
  const { ref, segments } = buildSegments(raw, urlRef);
  const resolve = anchorResolver(ref, segments);
  const seen = new Set<string>();
  const out: MarginNote[] = [];
  for (const l of links) {
    const kind = marginKind(l.type, l.category);
    const n = kind && resolve(l.anchorRef);
    if (!kind || !n || seen.has(`${n}|${l.sourceRef}`)) continue;
    seen.add(`${n}|${l.sourceRef}`);
    out.push({ n, kind, ref: l.sourceRef, heRef: l.sourceHeRef, studyRef: sefariaRefToStudyRef(l.sourceRef) });
  }
  return out.sort((a, b) => a.n - b.n || refCompare(a.ref, b.ref));
}

export interface CommentLink {
  ref: string;
  heRef: string;
  he: string;
  html: string | null;
}

/** קישורי פירוש: `on` — פירושים על הפירוש עצמו (שפתי חכמים על רש״י); `cites` — מקורות אחרים שמקושרים אליו */
export async function getCommentLinks(commentRef: string): Promise<{ on: CommentLink[]; cites: CommentLink[] }> {
  const links = await getTypedLinks(commentRef);
  // הטקסט שעליו הפירוש נכתב אינו "מצטט" אותו
  const base = commentRef.split(" on ").slice(1).join(" on ");
  const baseRef = base.replace(/:\d+$/, "");
  const seen = new Set<string>();
  const uniq = links.filter((l) => l.sourceRef !== commentRef && !seen.has(l.sourceRef) && seen.add(l.sourceRef) && !(base && (l.sourceRef === base || l.sourceRef === baseRef || baseRef.startsWith(l.sourceRef + ":"))));
  const on = uniq.filter((l) => COMMENTARY_CATEGORIES.has(l.category) && l.type === "commentary").slice(0, 12);
  const cites = uniq.filter((l) => !on.includes(l)).slice(0, 25);
  const { texts } = await bulkText(on.map((l) => l.sourceRef));
  const map = (l: TypedLink): CommentLink => ({ ref: l.sourceRef, heRef: l.sourceHeRef, he: l.he || l.en, html: texts[l.sourceRef] ? sanitizeHtml(texts[l.sourceRef]) : null });
  return { on: on.map(map).filter((x) => x.html), cites: cites.map((l) => ({ ...map(l), html: null })) };
}

// ---------------------------------------------------------------------------
// מילון (ג׳סטרו, קליין ועוד) — לחיצה על מילה
// ---------------------------------------------------------------------------

export interface WordEntry {
  lexicon: string;
  headword: string;
  morphology?: string;
  /** בניינים שהמילון מונה לפועל */
  stems?: string[];
  definitions: string[];
}

const LEXICON_HE: Record<string, string> = {
  "Jastrow Dictionary": "מילון ג׳סטרו",
  "Klein Dictionary": "מילון קליין",
  "BDB Augmented Strong": "BDB",
  "BDB Dictionary": "BDB",
  "Sefer HaShorashim": "ספר השורשים",
  "Kovetz Yesodot VaChakirot": "קובץ יסודות וחקירות",
};

function collectDefinitions(senses: unknown, out: string[], depth = 0): void {
  if (!Array.isArray(senses) || out.length >= 5 || depth > 3) return;
  for (const s of senses as { definition?: string; senses?: unknown }[]) {
    if (out.length >= 5) return;
    if (s.definition) {
      const d = sanitizeHtml(s.definition).replace(/<[^>]+>/g, (t) => (/^<\/?(i|b|em|strong)>$/i.test(t) ? t : ""));
      if (stripHtml(d).length > 1) out.push(d.length > 400 ? d.slice(0, 400) + "…" : d);
    }
    collectDefinitions(s.senses, out, depth + 1);
  }
}

function collectStems(senses: unknown, out: Set<string>, depth = 0): void {
  if (!Array.isArray(senses) || depth > 3) return;
  for (const s of senses as { grammar?: { verbal_stem?: string }; senses?: unknown }[]) {
    if (s.grammar?.verbal_stem) out.add(s.grammar.verbal_stem);
    collectStems(s.senses, out, depth + 1);
  }
}

function slimWords(raw: unknown): WordEntry[] {
  if (!Array.isArray(raw)) return [];
  return (raw as { parent_lexicon?: string; headword?: string; content?: { morphology?: string; senses?: unknown } }[])
    .map((w) => {
      const definitions: string[] = [];
      collectDefinitions(w.content?.senses, definitions);
      const stems = new Set<string>();
      collectStems(w.content?.senses, stems);
      return {
        lexicon: LEXICON_HE[w.parent_lexicon ?? ""] ?? w.parent_lexicon ?? "",
        headword: w.headword ?? "",
        morphology: w.content?.morphology,
        ...(stems.size ? { stems: [...stems] } : {}),
        definitions,
      };
    })
    .filter((w) => w.headword && w.definitions.length)
    .slice(0, 24);
}

export async function lookupWord(word: string, contextRef?: string): Promise<WordEntry[]> {
  const clean = word.replace(/[^ְ-ת'"״׳]/g, "").slice(0, 30);
  if (!clean) return [];
  const q = contextRef ? `?lookup_ref=${encodeURIComponent(contextRef)}&never_split=1` : "?never_split=1";
  return getJson(`${SEFARIA_BASE}/api/words/${encodeURIComponent(clean)}${q}`, slimWords);
}

// ---------------------------------------------------------------------------
// מחברים (פרופיל מפרש)
// ---------------------------------------------------------------------------

export interface AuthorProfile {
  slug: string;
  nameHe: string;
  nameEn: string;
  bioHe: string | null;
  birthYear: number | null;
  deathYear: number | null;
  birthPlace: string | null;
  deathPlace: string | null;
  heWiki: string | null;
  image: string | null;
}

function slimAuthor(raw: unknown): AuthorProfile | null {
  const t = raw as {
    slug?: string;
    primaryTitle?: { en?: string; he?: string };
    description?: { he?: string };
    properties?: Record<string, { value?: unknown }>;
    image?: { image_uri?: string };
  };
  if (!t?.slug) return null;
  const prop = (k: string) => t.properties?.[k]?.value;
  const num = (k: string) => (typeof prop(k) === "number" ? (prop(k) as number) : null);
  const str = (k: string) => (typeof prop(k) === "string" ? (prop(k) as string) : null);
  return {
    slug: t.slug,
    nameHe: t.primaryTitle?.he ?? "",
    nameEn: t.primaryTitle?.en ?? t.slug,
    bioHe: str("heBio") ?? t.description?.he ?? null,
    birthYear: num("birthYear"),
    deathYear: num("deathYear"),
    birthPlace: str("birthPlace"),
    deathPlace: str("deathPlace"),
    heWiki: str("heWikiLink"),
    image: t.image?.image_uri ?? null,
  };
}

export async function getAuthor(slug: string): Promise<AuthorProfile | null> {
  if (!/^[a-z0-9()-]{2,80}$/.test(slug)) return null;
  return getJson(`${SEFARIA_BASE}/api/topics/${encodeURIComponent(slug)}?with_links=0`, slimAuthor);
}

/** המחברים של חיבור ב-Sefaria (למשל "Ramban on Genesis" -> ramban) */
export async function getIndexAuthors(indexTitle: string): Promise<{ slug: string; he: string; en: string }[]> {
  return getJson(`${SEFARIA_BASE}/api/v2/index/${encodeURIComponent(indexTitle)}`, (raw) => {
    const a = (raw as { authors?: { slug?: string; he?: string; en?: string }[] })?.authors ?? [];
    return a.filter((x) => x.slug).map((x) => ({ slug: x.slug!, he: x.he ?? "", en: x.en ?? "" }));
  });
}

/** תיאור קצר של ספר מ-Sefaria (heShortDesc, ואם אין — enShortDesc) */
export async function getIndexDescription(indexTitle: string): Promise<{ he: string | null; en: string | null }> {
  return getJson(`${SEFARIA_BASE}/api/v2/index/${encodeURIComponent(indexTitle)}`, (raw) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    const str = (k: string) => (typeof r[k] === "string" && (r[k] as string).trim() ? stripHtml(r[k] as string).trim().slice(0, 400) : null);
    return { he: str("heShortDesc") ?? str("heDesc"), en: str("enShortDesc") };
  });
}

/** פענוח מראה מקום חופשי דרך Sefaria (גיבוי למנתח המקומי) */
export async function resolveNameViaSefaria(q: string): Promise<string | null> {
  const raw = await getJson<{ is_ref?: boolean; ref?: string }>(`${SEFARIA_BASE}/api/name/${encodeURIComponent(q)}?limit=0`);
  if (!raw.is_ref || !raw.ref) return null;
  return sefariaRefToStudyRef(raw.ref);
}

export interface NameInfo {
  isRef: boolean;
  ref: string | null;
  topics: { slug: string; title: string; type: string; primary: boolean }[];
}

/** זיהוי שם חופשי ב-Sefaria: מראה מקום ו/או נושאים (אישים, מושגים) */
export async function getNameInfo(q: string): Promise<NameInfo> {
  const clean = q.trim().slice(0, 80);
  if (!clean) return { isRef: false, ref: null, topics: [] };
  return getJson(`${SEFARIA_BASE}/api/name/${encodeURIComponent(clean)}?limit=8`, (raw) => {
    const r = raw as { is_ref?: boolean; ref?: string; completion_objects?: { title?: string; type?: string; key?: string; is_primary?: boolean }[] };
    return {
      isRef: !!r?.is_ref,
      ref: r?.ref ?? null,
      topics: (r?.completion_objects ?? [])
        .filter((o) => o.key && /Topic$/.test(o.type ?? ""))
        .map((o) => ({ slug: String(o.key), title: o.title ?? "", type: o.type ?? "", primary: !!o.is_primary })),
    };
  });
}

export interface TopicSource {
  ref: string;
  /** כתובת לימוד באתר (אם הספר בספרייה) */
  studyRef: string | null;
  title: string | null;
  prompt: string | null;
  /** הטקסט עצמו (במקורות הראשונים בתשובת "שאל") */
  html?: string;
}
export interface TopicInfo {
  slug: string;
  titleHe: string;
  titleEn: string;
  description: string | null;
  period: string | null;
  numSources: number;
  sources: TopicSource[];
  /** מושגים קשורים */
  related: { slug: string; he: string }[];
}

/** נושא ב-Sefaria (מושג או אישיות): תיאור עברי ומקורות מרכזיים — נשמר במטמון בצורה מצומצמת */
export async function getTopic(slug: string): Promise<TopicInfo | null> {
  if (!/^[a-z0-9()'-]{2,100}$/.test(slug)) return null;
  return getJson(`${SEFARIA_BASE}/api/v2/topics/${encodeURIComponent(slug)}?with_refs=1&with_links=1&annotate_links=1`, (raw) => {
    type RawRef = { ref?: string; is_sheet?: boolean; order?: { curatedPrimacy?: { he?: number }; pr?: number; tfidf?: number }; descriptions?: { he?: { title?: string; prompt?: string } } };
    const t = raw as {
      slug?: string;
      primaryTitle?: { he?: string; en?: string };
      description?: { he?: string };
      timePeriod?: { name?: { he?: string }; yearRange?: { he?: string } };
      numSources?: number;
      refs?: { about?: { refs?: RawRef[] } };
      links?: Record<string, { links?: { topic?: string; title?: { he?: string }; shouldDisplay?: boolean; order?: { numSources?: number } }[] }>;
    };
    if (!t?.slug) return null;
    const refs = (t.refs?.about?.refs ?? []).filter((r) => r.ref && !r.is_sheet);
    const score = (r: RawRef) => (r.order?.curatedPrimacy?.he ?? 0) * 1000 + (r.descriptions?.he?.title ? 500 : 0) + (r.order?.pr ?? 0) * 10 + Math.min(r.order?.tfidf ?? 0, 100) / 10;
    const sources = [...refs]
      .sort((a, b) => score(b) - score(a))
      .slice(0, 8)
      .map((r) => ({ ref: r.ref!, studyRef: sefariaRefToStudyRef(r.ref!), title: r.descriptions?.he?.title ?? null, prompt: r.descriptions?.he?.prompt ?? null }));
    const period = t.timePeriod?.name?.he ? `${t.timePeriod.name.he}${t.timePeriod.yearRange?.he ? ` (${t.timePeriod.yearRange.he.trim()})` : ""}` : null;
    return {
      slug: t.slug,
      titleHe: t.primaryTitle?.he ?? t.slug,
      titleEn: t.primaryTitle?.en ?? t.slug,
      description: t.description?.he?.trim() || null,
      period,
      numSources: t.numSources ?? refs.length,
      sources,
      related: Object.values(t.links ?? {})
        .flatMap((g) => g.links ?? [])
        .filter((l) => l.topic && l.title?.he && l.shouldDisplay !== false && l.topic !== t.slug)
        .sort((a, b) => (b.order?.numSources ?? 0) - (a.order?.numSources ?? 0))
        .filter((l, i, a) => a.findIndex((x) => x.topic === l.topic) === i)
        .slice(0, 10)
        .map((l) => ({ slug: l.topic!, he: l.title!.he! })),
    };
  });
}

/** פירושים של מפרשים מסוימים מכל הפרק, לפי סדר הקטעים (עד max פירושים) */
export async function getChapterCommentary(urlRef: string, names: string[], max: number): Promise<{ n: number; groups: CommentatorGroup[] }[]> {
  const [raw, links] = await Promise.all([getRawText(urlRef), getLinks(urlRef)]);
  const { ref, segments } = buildSegments(raw, urlRef);
  const picked = assignLinks(links, anchorResolver(ref, segments))
    .filter((a) => names.includes(a.info.en))
    .sort((a, b) => a.n - b.n || refCompare(a.link.sourceRef, b.link.sourceRef))
    .slice(0, max);
  const { texts, failed } = await fetchTexts(picked.map((a) => a.link.sourceRef));
  if (failed.length && failed.length === picked.length) throw new SefariaError("הפירושים לא נטענו כרגע מ-Sefaria. נסו שוב בעוד רגע.", 503);
  return Object.entries(buildGroups(picked, texts, segments))
    .map(([n, groups]) => ({ n: Number(n), groups }))
    .sort((a, b) => a.n - b.n);
}

// ---------------------------------------------------------------------------
// מהדורות/נוסחים (להשוואת נוסחים)
// ---------------------------------------------------------------------------

/** המהדורות העבריות/ארמיות של ספר — בלי תרגומים ובלי מהדורות בזכויות יוצרים */
export async function getHebrewVersions(indexTitle: string): Promise<VersionInfo[]> {
  // נשמר במטמון בצורה כמעט גולמית; הסינון אחרי — כך ששינוי בסינון חל מיד
  type RawVersion = { title: string; heTitle: string; license: string; source: string; language: string; actual: string; isSource?: boolean };
  const list = await getJson<RawVersion[]>(`${SEFARIA_BASE}/api/texts/versions/${encodeURIComponent(indexTitle.replace(/ /g, "_"))}`, (raw) =>
    (Array.isArray(raw) ? (raw as Record<string, unknown>[]) : []).map((v) => ({
      title: String(v.versionTitle ?? ""),
      heTitle: String(v.versionTitleInHebrew ?? ""),
      license: String(v.license ?? ""),
      source: String(v.versionSource ?? ""),
      language: String(v.language ?? ""),
      actual: String(v.actualLanguage ?? v.language ?? ""),
      ...(typeof v.isSource === "boolean" ? { isSource: v.isSource } : {}),
    })),
  );
  const out: VersionInfo[] = [];
  for (const v of Array.isArray(list) ? list : []) {
    if (v.language !== "he" || !["he", "arc"].includes(v.actual)) continue;
    // תרגומים שמסומנים כעברית (יידיש, ערבית-יהודית, תרגום לעברית מודרנית)
    if (v.isSource === false || /judeo-|yiddish|\[[a-z]{2,3}\]\s*$/i.test(v.title)) continue;
    if (!v.title || !isOpenLicense(v.license) || out.some((o) => o.title === v.title)) continue;
    out.push({ title: v.title, heTitle: v.heTitle, license: v.license, source: v.source });
  }
  return out;
}

/** טקסט הפרק/הדף במהדורה מסוימת, מפוצל לקטעים לפי אותו מבנה כמו מסך הלימוד */
export async function getVersionSegments(urlRef: string, versionTitle: string): Promise<VersionSegment[]> {
  const raw = await getJson<RawText>(
    `${SEFARIA_BASE}/api/texts/${encodeURIComponent(urlRef)}?context=0&pad=0&vhe=${encodeURIComponent(versionTitle)}`,
    slimRawText,
  );
  const { segments } = buildSegments({ ...raw, text: undefined }, urlRef);
  return segments.map((s) => ({ n: s.n, key: s.path.join(":"), label: s.label, html: s.html }));
}

/** חלק מספר בעל מבנה מיוחד (ספרא, הגדה): פסקאות ושם המהדורה */
export async function getLiveText(ref: string): Promise<{ paragraphs: string[]; version: string }> {
  const d = await getJson(`${SEFARIA_BASE}/api/v3/texts/${encodeURIComponent(ref)}?version=hebrew`, (raw) => {
    const v = (raw as { versions?: { versionTitle?: string; text?: unknown }[] })?.versions?.[0];
    const flat = (x: unknown): string[] => (Array.isArray(x) ? x.flatMap(flat) : typeof x === "string" && x.trim() ? [x] : []);
    return { paragraphs: flat(v?.text), version: v?.versionTitle ?? "" };
  });
  return { paragraphs: d.paragraphs.map((p) => sanitizeHtml(p)), version: d.version };
}

/** כמה קטעים של חיבור בבקשה אחת (bulktext), כל קטע כרשימת פסקאות. לתפילות שלמות: מחזור וקינות. קטע שלא נטען אינו במפה */
export async function getLiveParts(refs: string[]): Promise<Record<string, string[]>> {
  const chunks: string[][] = [[]];
  let len = 0;
  for (const r of refs) {
    const l = encodeURIComponent(r).length + 1;
    if (len + l > 2400) { chunks.push([]); len = 0; }
    chunks[chunks.length - 1].push(r);
    len += l;
  }
  const flat = (x: unknown): string[] => (Array.isArray(x) ? x.flatMap(flat) : typeof x === "string" && x.trim() ? [x] : []);
  const out: Record<string, string[]> = {};
  await pool(chunks, 2, async (c) => {
    const d = await getJson(`${SEFARIA_BASE}/api/bulktext/${c.map((r) => encodeURIComponent(r)).join("|")}?parts=1`, (raw) => Object.fromEntries(Object.entries((raw ?? {}) as Record<string, { he?: unknown }>).map(([k, v]) => [k, flat(v?.he)]))).catch(() => ({}) as Record<string, string[]>);
    for (const [k, v] of Object.entries(d)) if (v.length) out[k] = v.map((h) => sanitizeHtml(h));
  });
  return out;
}

/** גרסאות של פירוש אחד: אותו פירוש בכל המהדורות הפתוחות שלו */
export async function getCommentVersions(ref: string): Promise<{ title: string; heTitle: string; html: string }[]> {
  const index = ref.replace(/ \d[\d:ab-]*$/, "");
  const list = (await getHebrewVersions(index)).slice(0, 6);
  if (list.length < 2) return [];
  const out = await pool(list, 2, async (v) => {
    const d = await getJson(`${SEFARIA_BASE}/api/v3/texts/${encodeURIComponent(ref)}?version=${encodeURIComponent(`hebrew|${v.title}`)}`, (raw) => ({ he: joinHe((raw as { versions?: { text?: unknown }[] })?.versions?.[0]?.text) })).catch(() => ({ he: "" }));
    return { title: v.title, heTitle: v.heTitle, html: sanitizeHtml(d.he) };
  });
  return out.filter((v) => stripHtml(v.html));
}

/** החיבורים של מחבר ב-Sefaria */
export async function getAuthorWorks(slug: string): Promise<{ he: string; en: string; desc: string; year: number | null }[]> {
  if (!/^[a-z0-9()-]{2,80}$/.test(slug)) return [];
  return getJson(`${SEFARIA_BASE}/api/v2/topics/${encodeURIComponent(slug)}?with_indexes=1`, (raw) =>
    ((raw as { indexes?: { url?: string; title?: { en?: string; he?: string }; description?: { he?: string }; compDate?: number | number[] }[] })?.indexes ?? [])
      .filter((x) => x.title?.he)
      .slice(0, 60)
      .map((x) => ({ he: x.title!.he!.replace(/"/g, "״"), en: x.title?.en ?? "", desc: (x.description?.he ?? "").slice(0, 240), year: Array.isArray(x.compDate) ? (x.compDate[0] ?? null) : (x.compDate ?? null) })),
  );
}
