// חיפוש בכל הספרייה דרך מנוע החיפוש של Sefaria (/api/search-wrapper, Elasticsearch).
// הסינון לפי קורפוס נעשה לפי נתיבי הקטגוריות המדויקים של גוף הספרים (בלי המפרשים, אלא אם ביקשו).

import { CORPORA, BOOKS, type Corpus } from "./catalog";
import { SefariaError, sefariaRefToStudyRef } from "./sefaria";
import { SEFARIA_BASE } from "./text-utils";
import { classifyCommentator } from "./commentators";
import { commentatorOfRef, hasExactNikud, hasNikud, highlightTerms, parseSearchOps, prefixVariants, relativeScores, snippetHasWildcards, spellingVariants } from "./search-ops";

const SEDARIM = ["Seder Zeraim", "Seder Moed", "Seder Nashim", "Seder Nezikin", "Seder Kodashim", "Seder Tahorot"];
const MT_SEFARIM = ["Sefer Madda", "Sefer Ahavah", "Sefer Zemanim", "Sefer Nashim", "Sefer Kedushah", "Sefer Haflaah", "Sefer Zeraim", "Sefer Avodah", "Sefer Korbanot", "Sefer Taharah", "Sefer Nezikim", "Sefer Kinyan", "Sefer Mishpatim", "Sefer Shoftim"];

/** הספרים הנוספים (catalog-more) נושאים את הנתיב שלהם; כמה חלקים של אותו ספר — נתיב אחד */
const morePaths = (c: Corpus): string[] => [...new Set(BOOKS.filter((b) => b.corpus === c && b.path).map((b) => b.path!))];

/** נתיבי קטגוריה (path) של גוף הטקסטים בכל קורפוס — מסנן OR ב-Sefaria */
export const CORPUS_PATHS: Record<Corpus, string[]> = {
  TANAKH: ["Tanakh/Torah", "Tanakh/Prophets", "Tanakh/Writings"],
  MISHNAH: SEDARIM.map((s) => `Mishnah/${s}`),
  BAVLI: SEDARIM.map((s) => `Talmud/Bavli/${s}`),
  YERUSHALMI: SEDARIM.map((s) => `Talmud/Yerushalmi/${s}`),
  TOSEFTA: ["Tosefta/Vilna Edition"],
  MIDRASH: BOOKS.filter((b) => b.corpus === "MIDRASH" && !b.path).map((b) => `Midrash/Aggadah/Midrash Rabbah/${b.en}`).concat(morePaths("MIDRASH")),
  HALAKHA: [
    ...MT_SEFARIM.map((s) => `Halakhah/Mishneh Torah/${s}`),
    ...BOOKS.filter((b) => b.en.startsWith("Shulchan Arukh, ")).map((b) => `Halakhah/Shulchan Arukh/${b.en}`),
    ...morePaths("HALAKHA"),
  ],
  MACHSHAVA: morePaths("MACHSHAVA"),
};

/** כולל מפרשים: שורשי הקטגוריות של הקורפוס ושל מפרשיו */
const CORPUS_ROOTS_WITH_COMMENTARY: Record<Corpus, string[]> = {
  TANAKH: ["Tanakh", "Tanakh Commentary"],
  MISHNAH: ["Mishnah", "Mishnah Commentary"],
  BAVLI: ["Talmud/Bavli"],
  YERUSHALMI: ["Talmud/Yerushalmi"],
  TOSEFTA: ["Tosefta"],
  MIDRASH: ["Midrash/Aggadah/Midrash Rabbah", ...morePaths("MIDRASH")],
  HALAKHA: ["Halakhah/Mishneh Torah", "Halakhah/Shulchan Arukh", ...morePaths("HALAKHA")],
  MACHSHAVA: morePaths("MACHSHAVA"),
};

export interface SearchHit {
  ref: string;
  heRef: string;
  /** מסך הלימוד באתר (אם הספר בספרייה), אחרת null */
  studyRef: string | null;
  sefariaUrl: string;
  /** קטע מודגש (HTML עם <b> בלבד) */
  snippet: string;
  isCommentary: boolean;
  /** שם המפרש באנגלית (לתוצאות פירוש) */
  commentator?: string;
  /** התאמה יחסית לתוצאה הטובה ביותר בעמוד (0–1) */
  score?: number;
}

export interface SearchResult {
  total: number;
  hits: SearchHit[];
  /** כמה תוצאות (לפני איחוד גרסאות) נצרכו — ההיסט לעמוד הבא */
  nextFrom: number | null;
}

/** "Rashi on Genesis 1:3:1" -> הפסוק/הקטע שעליו הפירוש */
function baseRefOf(ref: string): string {
  const m = ref.match(/ on (.+)$/);
  return m ? m[1].replace(/:\d+$/, "") : ref;
}

/** קטע תוצאה בטוח להזרקה: רק <b>, קיצור ל-420 תווים בלי לחתוך תגית באמצע, וכל <b> פתוח נסגר —
 *  אחרת הדפדפן "גורר" את ההדגשה לפריט הבא וזה שובר hydration */
export function cleanSnippet(s: string): string {
  let out = s
    .replace(/<(?!\/?b>)[^>]*>/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 420)
    .replace(/<\/?b?$/i, "");
  let open = 0;
  out = out.replace(/<(\/?)b>/gi, (m, close: string) => {
    if (close) {
      if (open === 0) return "";
      open--;
      return m;
    }
    open++;
    return m;
  });
  return out + "</b>".repeat(open);
}

interface RawHit {
  _score?: number;
  _source: { ref: string; heRef: string; path?: string };
  highlight?: Record<string, string[]>;
}

/** נתיבי הקטגוריה של ספר אחד (חיפוש בתוך ספר מסוים). Sefaria מתאימה נתיב לפי התחלה,
 *  ולכן מספיק לצרף את שם הספר לכל נתיבי הקורפוס שלו (בתוספתא — גם לכל סדר) */
export function bookSearchPaths(en: string): string[] | null {
  const book = BOOKS.find((b) => b.en === en);
  if (!book) return null;
  if (book.path) return [book.path];
  const roots = CORPUS_PATHS[book.corpus];
  const own = roots.filter((r) => r.endsWith(`/${book.en}`));
  if (own.length) return own;
  const paths = roots.flatMap((r) => (book.corpus === "TOSEFTA" ? SEDARIM.map((sd) => `${r}/${sd}/${book.en}`) : [`${r}/${book.en}`]));
  return [...new Set(paths)];
}

const memo = new Map<string, { t: number; v: SearchResult }>();
/** תוצאות גולמיות לבקשה — כל קטע חוזר פעם לכל נוסח, ולכן מושכים הרבה ומאחדים */
const PAGE = 100;

export interface SearchOptions {
  corpus?: Corpus | null;
  commentary?: boolean;
  from?: number;
  exact?: boolean;
  exclude?: Set<string>;
  book?: string | null;
  /** כתיב מלא וחסר: מחפשים גם וריאנטים של ו/י */
  spell?: boolean;
  /** ניקוד מדויק: רק קטעים שבהם המילה מנוקדת בדיוק כמו בחיפוש */
  nikud?: boolean;
}

export async function searchLibrary(query: string, opts: SearchOptions = {}): Promise<SearchResult> {
  const ops = parseSearchOps(query.replace(/[<>{}[\]\\]/g, " "));
  const nikudWanted = !!opts.nikud && hasNikud(query);
  const commentary = !!opts.commentary || !!ops.commentator || !!ops.era;
  // ספר שמחולק לחלקים (טור, זוהר): הנתיב ב-Sefaria משותף לכולם, והחלק נבדק לפי מראה המקום
  const part = opts.book ? BOOKS.find((b) => b.en === opts.book && b.path && !b.path.endsWith(`/${b.en}`)) : undefined;
  const filtering = !!(part || ops.commentator || ops.era || ops.wildcards.length || nikudWanted);
  const queries = opts.spell ? spellingVariants(ops.text) : ops.root ? prefixVariants(ops.text) : [ops.text];
  const keep = (h: SearchHit): boolean => {
    if (opts.exclude?.has(h.ref)) return false;
    if (part && !h.ref.startsWith(`${part.en} `)) return false;
    if (ops.commentator && h.commentator !== ops.commentator.en) return false;
    if (ops.era && (!h.commentator || classifyCommentator(h.commentator, undefined).era !== ops.era)) return false;
    if (!snippetHasWildcards(h.snippet, ops.wildcards)) return false;
    if (nikudWanted && !hasExactNikud(h.snippet, ops.text)) return false;
    return true;
  };
  // עמוד שכולו נוסחים כפולים או תוצאות שסוננו — ממשיכים לעמוד הבא (עד 3 פעמים; עם סינון עד 5)
  let from = opts.from ?? 0;
  for (let i = 0; i < (filtering ? 5 : 3); i++) {
    const pages = await Promise.all(queries.map((qq) => searchPage(qq, { ...opts, commentary, slop: ops.slop, from })));
    const merged = new Map<string, SearchHit>();
    for (const p of pages) for (const h of p.hits) if (!merged.has(h.ref)) merged.set(h.ref, h);
    const nexts = pages.map((p) => p.nextFrom).filter((n): n is number => n !== null);
    const nextFrom = nexts.length ? Math.max(...nexts) : null;
    const total = Math.max(...pages.map((p) => p.total));
    const fresh = [...merged.values()].filter(keep).map((h) => ({ ...h, snippet: highlightTerms(h.snippet, ops.text) }));
    if (fresh.length || nextFrom === null) return { total, hits: fresh, nextFrom };
    from = nextFrom;
  }
  return { total: 0, hits: [], nextFrom: null };
}

async function searchPage(query: string, opts: { corpus?: Corpus | null; commentary?: boolean; from?: number; exact?: boolean; book?: string | null; slop?: number }): Promise<SearchResult> {
  const q = query.replace(/[<>{}[\]\\]/g, " ").trim().slice(0, 120);
  if (!q) return { total: 0, hits: [], nextFrom: null };
  const from = Math.max(0, Math.min(opts.from ?? 0, 2000));
  const corpora = opts.corpus ? [opts.corpus] : CORPORA;
  const filters = (opts.book ? bookSearchPaths(opts.book) : null) ?? corpora.flatMap((c) => (opts.commentary ? CORPUS_ROOTS_WITH_COMMENTARY[c] : CORPUS_PATHS[c]));
  const key = JSON.stringify([q, filters, from, opts.exact, opts.slop]);
  const hit = memo.get(key);
  if (hit && Date.now() - hit.t < 10 * 60_000) return hit.v;

  const field = opts.exact ? "exact" : "naive_lemmatizer";
  const body = {
    query: q,
    type: "text",
    field,
    size: PAGE,
    // Sefaria מדפדפת לפי start (השדה from נשמר לתאימות לאחור)
    start: from,
    from,
    slop: opts.exact ? 0 : (opts.slop ?? 10),
    source_proj: true,
    sort_method: "score",
    filters,
    filter_fields: filters.map(() => "path"),
    aggs: [],
  };
  let res: Response | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);
    try {
      res = await fetch(`${SEFARIA_BASE}/api/search-wrapper`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: controller.signal, cache: "no-store" });
      if (res.status !== 429 && res.status < 500) break;
    } catch {
      res = null;
    } finally {
      clearTimeout(timer);
    }
    await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
  }
  if (!res) throw new SefariaError("מנוע החיפוש של Sefaria לא זמין כרגע. נסו שוב בעוד רגע.", 503);
  if (!res.ok) throw new SefariaError(`החיפוש נכשל (Sefaria החזירה ${res.status})`, res.status);
  const data = (await res.json()) as { hits?: { total?: number | { value: number }; hits?: RawHit[] } };
  const raw = data.hits?.hits ?? [];
  const total = typeof data.hits?.total === "number" ? data.hits.total : (data.hits?.total?.value ?? 0);

  // אותו קטע מופיע פעם לכל גרסה (נוסח) — מאחדים לפי ref
  const seen = new Set<string>();
  const hits: SearchHit[] = [];
  const rel = relativeScores(raw.map((h) => h._score));
  for (const [idx, h] of raw.entries()) {
    const ref = h._source.ref;
    if (seen.has(ref)) continue;
    seen.add(ref);
    const isCommentary = / on /.test(ref) || /Commentary|Rishonim|Acharonim/.test(h._source.path ?? "");
    const snippet = cleanSnippet((h.highlight?.[field] ?? h.highlight?.naive_lemmatizer ?? h.highlight?.exact ?? []).join(" … "));
    hits.push({
      ref,
      heRef: h._source.heRef || ref,
      studyRef: sefariaRefToStudyRef(baseRefOf(ref)),
      sefariaUrl: `${SEFARIA_BASE}/${encodeURIComponent(ref.replace(/ /g, "_"))}?lang=he`,
      snippet,
      isCommentary,
      commentator: isCommentary ? commentatorOfRef(ref) : undefined,
      score: rel[idx],
    });
  }
  const v: SearchResult = { total, hits, nextFrom: from + PAGE < total ? from + PAGE : null };
  memo.set(key, { t: Date.now(), v });
  if (memo.size > 300) memo.delete(memo.keys().next().value!);
  return v;
}
