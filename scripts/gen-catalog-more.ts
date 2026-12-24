/**
 * מחולל הספרים הנוספים (מכילתא, ספרי, תנחומא, טור, משנה ברורה, מוסר, מחשבה, זוהר) מתוך Sefaria:
 *   /api/shape/{ספר}         — החלקים, מספר הפרקים והשמות העבריים
 *   /api/v2/raw/index/{ספר}  — נתיב הקטגוריה (לסינון בחיפוש)
 * וגם שמות פרקי המשנה וגבולותיהם בכל מסכת בבלי (alt_structs.Chapters).
 * הפלט: src/data/catalog-more.json, src/data/perakim.json. השמות העבריים והמחברים — עריכתיים, כאן בטבלה.
 *
 *   npx tsx scripts/gen-catalog-more.ts
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { booksByCorpus } from "../src/lib/catalog";

const BASE = "https://www.sefaria.org";
interface Shape { title?: string; heTitle?: string; length: number; chapters?: unknown }
interface Spec {
  root: string;
  corpus: "MIDRASH" | "HALAKHA" | "MACHSHAVA";
  group: string;
  noun?: string;
  author: string;
  era: string;
  /** שם עברי לחלק (ברירת מחדל: heTitle של Sefaria) */
  he?: (title: string, heTitle: string) => string;
  aliases?: (he: string) => string[];
  /** אילו חלקים לקחת */
  keep?: (title: string) => boolean;
}

const strip = (s: string) => s.replace(/[\u0591-\u05C7]/g, "").replace(/"/g, "״").replace(/'/g, "׳").trim();
const afterComma = (s: string) => strip(s).split(", ").slice(1).join(", ");

const SPECS: Spec[] = [
  { root: "Mekhilta DeRabbi Yishmael", corpus: "MIDRASH", group: "מדרשי הלכה", noun: "פרשה", author: "מבית מדרשו של רבי ישמעאל", era: "התנאים", he: (_t, h) => `מכילתא ${afterComma(h)}` },
  { root: "Sifrei Bamidbar", corpus: "MIDRASH", group: "מדרשי הלכה", noun: "פיסקא", author: "מבית מדרשו של רבי ישמעאל", era: "התנאים", aliases: () => ["ספרי על במדבר"] },
  { root: "Sifrei Devarim", corpus: "MIDRASH", group: "מדרשי הלכה", noun: "פיסקא", author: "עיקרו מבית מדרשו של רבי עקיבא", era: "התנאים", aliases: () => ["ספרי על דברים"] },
  { root: "Pirkei DeRabbi Eliezer", corpus: "MIDRASH", group: "מדרשי אגדה", noun: "פרק", author: "מיוחס לרבי אליעזר בן הורקנוס", era: "מיוחס לתנאים; העריכה מאוחרת", aliases: () => ["פרקי דר״א", "פדר״א"] },
  { root: "Avot DeRabbi Natan", corpus: "MIDRASH", group: "מדרשי אגדה", noun: "פרק", author: "מיוחס לרבי נתן", era: "מיוחס לתנאים; העריכה מאוחרת" },
  { root: "Midrash Tehillim", corpus: "MIDRASH", group: "מדרשי אגדה", noun: "מזמור", author: "חכמי ארץ ישראל (לא מחבר יחיד)", era: "נערך לאורך דורות", aliases: () => ["שוחר טוב", "מדרש שוחר טוב", "מדרש תהלים"] },
  { root: "Midrash Tanchuma", corpus: "MIDRASH", group: "מדרש תנחומא", noun: "סימן", author: "מיוחס לרבי תנחומא בר אבא", era: "האמוראים; העריכה מאוחרת", he: (_t, h) => `תנחומא ${afterComma(h)}`, aliases: (h) => [`מדרש ${h}`] },
  { root: "Tur", corpus: "HALAKHA", group: "טור", noun: "סימן", author: "רבי יעקב בן אשר (בעל הטורים)", era: "הראשונים — המחצית הראשונה של המאה ה-14", he: (_t, h) => `טור ${afterComma(h)}`, keep: (t) => !/Introduction/.test(t) },
  { root: "Mishnah Berurah", corpus: "HALAKHA", group: "פוסקים אחרונים", noun: "סימן", author: "רבי ישראל מאיר הכהן מראדין (החפץ חיים)", era: "האחרונים — נדפס בשנים 1884–1907", aliases: () => ["משנ״ב"] },
  { root: "Kitzur Shulchan Arukh", corpus: "HALAKHA", group: "פוסקים אחרונים", noun: "סימן", author: "רבי שלמה גאנצפריד", era: "האחרונים — נדפס לראשונה בשנת 1864", he: () => "קיצור שולחן ערוך", aliases: () => ["קיצור שו״ע", "קצשו״ע"] },
  { root: "Chayyei Adam", corpus: "HALAKHA", group: "פוסקים אחרונים", noun: "כלל", author: "רבי אברהם דנציג", era: "האחרונים — ראשית המאה ה-19" },
  { root: "Sefer HaChinukh", corpus: "HALAKHA", group: "מניין המצוות", noun: "מצווה", author: "מיוחס לרבי אהרן הלוי מברצלונה", era: "הראשונים — המאה ה-13", aliases: () => ["החינוך"] },
  { root: "Mesillat Yesharim", corpus: "MACHSHAVA", group: "מוסר", noun: "פרק", author: "רבי משה חיים לוצאטו (רמח״ל)", era: "האחרונים — נדפס בשנת 1740" },
  { root: "Tomer Devorah", corpus: "MACHSHAVA", group: "מוסר", noun: "פרק", author: "רבי משה קורדובירו (רמ״ק)", era: "חכמי צפת — המאה ה-16" },
  { root: "Sha'arei Teshuvah", corpus: "MACHSHAVA", group: "מוסר", noun: "שער", author: "רבנו יונה גירונדי", era: "הראשונים — המאה ה-13", aliases: () => ["שערי תשובה לרבנו יונה"] },
  { root: "Orchot Tzadikim", corpus: "MACHSHAVA", group: "מוסר", noun: "שער", author: "מחבר לא ידוע", era: "הראשונים — אשכנז, המאה ה-15" },
  { root: "Pele Yoetz", corpus: "MACHSHAVA", group: "מוסר", noun: "ערך", author: "רבי אליעזר פאפו", era: "האחרונים — נדפס בשנת 1824" },
  { root: "Shemirat HaLashon", corpus: "MACHSHAVA", group: "שמירת הלשון", noun: "פרק", author: "רבי ישראל מאיר הכהן מראדין (החפץ חיים)", era: "האחרונים — המאה ה-19", he: (t, h) => (t.endsWith("Epilogue") ? strip(h).replace(", חתימת הספר", " — חתימה").replace("שמירת הלשון, ", "שמירת הלשון ") : `שמירת הלשון ${afterComma(h).replace("חלק ראשון, ", "")}`), keep: (t) => !/Introduction/.test(t) },
  { root: "Duties of the Heart", corpus: "MACHSHAVA", group: "חובות הלבבות", noun: "פרק", author: "רבנו בחיי אבן פקודה", era: "הראשונים — המאה ה-11", he: (_t, h) => `חובות הלבבות ${afterComma(h).split(" - ").pop()}`, aliases: (h) => [h.replace("חובות הלבבות ", "")], keep: (t) => !/Introduction|Addenda/.test(t) },
  { root: "Kuzari", corpus: "MACHSHAVA", group: "מחשבה", noun: "מאמר", author: "רבי יהודה הלוי", era: "הראשונים — המאה ה-12", he: () => "הכוזרי", aliases: () => ["כוזרי", "ספר הכוזרי"] },
  { root: "Guide for the Perplexed", corpus: "MACHSHAVA", group: "מחשבה", noun: "פרק", author: "הרמב״ם (רבי משה בן מימון)", era: "הראשונים — סוף המאה ה-12", he: (_t, h) => `מורה נבוכים ${afterComma(h)}`, aliases: (h) => [h.replace("׳", ""), h.replace("חלק ", "")], keep: (t) => /Part \d$/.test(t) },
  { root: "Eight Chapters", corpus: "MACHSHAVA", group: "מחשבה", noun: "פרק", author: "הרמב״ם (הקדמתו לפירוש מסכת אבות)", era: "הראשונים — המאה ה-12", aliases: () => ["שמונה פרקים לרמב״ם"] },
  { root: "Zohar", corpus: "MACHSHAVA", group: "ספר הזוהר", noun: "פרק", author: "מיוחס לרבי שמעון בר יוחאי", era: "נתפרסם בספרד בסוף המאה ה-13", he: (_t, h) => `זוהר ${afterComma(h)}`, aliases: (h) => [h.replace("זוהר ", "הזוהר ")], keep: (t) => !/Addenda/.test(t) },
  { root: "Ein Yaakov", corpus: "MIDRASH", group: "עין יעקב", noun: "פרק", author: "רבי יעקב בן חביב", era: "הראשונים — ראשית המאה ה-16", he: (_t, h) => `עין יעקב ${afterComma(h)}` },
  { root: "Sefer HaMitzvot", corpus: "HALAKHA", group: "ספר המצוות", noun: "מצווה", author: "הרמב״ם (רבי משה בן מימון)", era: "הראשונים — המאה ה-12", he: (_t, h) => `ספר המצוות ${afterComma(h)}`, keep: (t) => /(Shorashim|Positive Commandments|Negative Commandments)$/.test(t) },
  { root: "Tiferet Yisrael", corpus: "MACHSHAVA", group: "מחשבה", noun: "פרק", author: "המהר״ל מפראג (רבי יהודה ליווא)", era: "האחרונים — נדפס בשנת 1599", aliases: () => ["תפארת ישראל למהר״ל"] },
  { root: "Sefer Charedim", corpus: "MACHSHAVA", group: "ספר חרדים", noun: "פרק", author: "רבי אלעזר אזכרי", era: "חכמי צפת — המאה ה-16", he: (_t, h) => `ספר חרדים ${afterComma(h)}` },
  { root: "Tanya", corpus: "MACHSHAVA", group: "ספר התניא", noun: "פרק", author: "רבי שניאור זלמן מלאדי", era: "האחרונים — נדפס בשנת 1796", he: (t) => `תניא ${{ "I;": "ליקוטי אמרים", "II;": "שער היחוד והאמונה", "III;": "אגרת התשובה", "IV;": "אגרת הקודש", "V;": "קונטרס אחרון" }[t.split("Part ")[1].split(" ")[0]]}`, aliases: (h) => (h === "תניא ליקוטי אמרים" ? ["תניא", "ספר התניא"] : [h.replace("תניא ", "")]), keep: (t) => !/Approbation|Title|Foreword|Katan/.test(t) },
  { root: "Likutei Moharan", corpus: "MACHSHAVA", group: "ליקוטי מוהר״ן", noun: "תורה", author: "רבי נחמן מברסלב", era: "האחרונים — נדפס בשנת 1808", aliases: () => ["ליקוטי מוהרן", "ליקוטי מוהר״ן קמא"] },
  { root: "Likutei Moharan, Part II", corpus: "MACHSHAVA", group: "ליקוטי מוהר״ן", noun: "תורה", author: "רבי נחמן מברסלב", era: "האחרונים — נדפס בשנת 1811", he: () => "ליקוטי מוהר״ן תניינא" },
];

/** Sefaria מגבילה קצב (429): שתי בקשות בו זמנית, המתנה לפי Retry-After, ותשובות שכבר ירדו נשמרות בתיקייה זמנית */
const CACHE = join(tmpdir(), "sefer-gen-catalog");
mkdirSync(CACHE, { recursive: true });
let active = 0;
const waiting: (() => void)[] = [];
async function json<T>(url: string): Promise<T> {
  const file = join(CACHE, encodeURIComponent(url.slice(BASE.length)) + ".json");
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as T;
  while (active >= 2) await new Promise<void>((r) => waiting.push(r));
  active++;
  let last = "";
  try {
    for (let i = 0; i < 5; i++) {
      let wait = 3000 * (i + 1);
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
        if (r.ok) {
          const text = await r.text();
          const value = JSON.parse(text) as T;
          writeFileSync(file, text);
          await new Promise((res) => setTimeout(res, 250));
          return value;
        }
        last = String(r.status);
        const ra = Number(r.headers.get("retry-after"));
        if (ra > 0) wait = Math.min(ra * 1000, 60_000);
      } catch (e) {
        last = String(e);
      }
      await new Promise((res) => setTimeout(res, wait));
    }
    throw new Error(`נכשל (${last}): ${url}`);
  } finally {
    active--;
    waiting.shift()?.();
  }
}

const isNode = (c: unknown): c is Shape => !!c && typeof c === "object" && !Array.isArray(c);
function leaves(s: Shape, out: Shape[] = []): Shape[] {
  if (Array.isArray(s.chapters) && s.chapters.some(isNode)) s.chapters.filter(isNode).forEach((c) => leaves(c, out));
  else out.push(s);
  return out;
}
const filled = (c: unknown): boolean => (Array.isArray(c) ? c.some(filled) : (c as number) > 0);
/** פרקים ריקים באמצע הספר (מדרש תהילים מג) — מדלגים עליהם */
function emptySections(s: Shape): number[] {
  if (!Array.isArray(s.chapters)) return [];
  return s.chapters.slice(0, realLength(s)).flatMap((c, i) => (filled(c) ? [] : [i + 1]));
}
function realLength(s: Shape): number {
  if (!Array.isArray(s.chapters)) return s.length;
  let n = s.chapters.length;
  while (n > 0 && !filled(s.chapters[n - 1])) n--;
  return n;
}

async function build(spec: Spec) {
  const [shape] = await json<Shape[]>(`${BASE}/api/shape/${encodeURIComponent(spec.root)}`);
  const idx = await json<{ title: string; categories: string[] }>(`${BASE}/api/v2/raw/index/${encodeURIComponent(spec.root)}`);
  // חלק שאינו מחולק לפרקים (הקדמה) אינו "ספר" במסך הלימוד
  const parts = leaves(shape).filter((s) => s.title && Array.isArray(s.chapters) && (spec.keep?.(s.title) ?? true));
  return parts.map((s) => {
    const he = spec.he ? spec.he(s.title!, s.heTitle!) : strip(s.heTitle!);
    const aliases = spec.aliases?.(he).filter((a) => a !== he);
    const skip = emptySections(s);
    return { en: s.title!, he, corpus: spec.corpus, group: spec.group, chapters: realLength(s), ...(skip.length ? { skip } : {}), ...(aliases?.length ? { aliases } : {}), noun: spec.noun, author: spec.author, era: spec.era, path: [...idx.categories, idx.title].join("/") };
  });
}

interface AltNode { wholeRef: string; numeric_equivalent?: number; titles: { lang: string; text: string; primary?: boolean }[] }
async function perakim() {
  const out: Record<string, { he: string; from: string }[]> = {};
  for (const b of booksByCorpus("BAVLI")) {
    const idx = await json<{ alt_structs?: { Chapters?: { nodes: AltNode[] } } }>(`${BASE}/api/v2/raw/index/${encodeURIComponent(b.en)}`);
    const nodes = idx.alt_structs?.Chapters?.nodes ?? [];
    out[b.en] = nodes.map((n) => {
      const m = /(\d+[ab])(?::(\d+))?/.exec(n.wholeRef.slice(b.en.length));
      if (!m) throw new Error(`גבול פרק לא מובן: ${n.wholeRef}`);
      return { he: strip(n.titles.find((t) => t.lang === "he" && t.primary)?.text ?? ""), from: m[2] && m[2] !== "1" ? `${m[1]}.${m[2]}` : m[1] };
    });
  }
  return out;
}

async function main() {
  const [lists, per] = await Promise.all([Promise.all(SPECS.map(build)), perakim()]);
  const books = lists.flat();
  const bad = books.filter((b) => !b.en || !b.he || !(b.chapters > 0));
  if (bad.length) throw new Error(`ספרים פגומים: ${JSON.stringify(bad)}`);
  if (new Set(books.map((b) => b.en)).size !== books.length || new Set(books.map((b) => b.he)).size !== books.length) throw new Error("שם כפול");
  const missing = Object.entries(per).filter(([, v]) => !v.length || v.some((x) => !x.he));
  if (missing.length) throw new Error(`מסכתות בלי פרקים: ${missing.map(([k]) => k)}`);
  const dir = join(__dirname, "..", "src", "data");
  writeFileSync(join(dir, "catalog-more.json"), JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), source: "Sefaria /api/shape + /api/v2/raw/index", books }, null, 1) + "\n");
  writeFileSync(join(dir, "perakim.json"), JSON.stringify(per) + "\n");
  console.log(`✓ ${books.length} ספרים, ${Object.values(per).flat().length} פרקי משנה ב-${Object.keys(per).length} מסכתות`);
}
main();
