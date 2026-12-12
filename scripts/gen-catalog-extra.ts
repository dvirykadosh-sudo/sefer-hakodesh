/**
 * מחולל הקטלוג המורחב (תוספתא, מדרש רבה, משנה תורה, שולחן ערוך) מתוך Sefaria:
 *   /api/index      — רשימת הכותרות של משנה תורה לפי "ספר"
 *   /api/shape/...  — מספר הפרקים/הסימנים ושם עברי לכל חיבור
 * הפלט נכתב לקובץ סטטי src/data/catalog-extra.json, כך שהאתר לא תלוי ברשת בשביל הקטלוג.
 *
 *   NODE_USE_ENV_PROXY=1 npx tsx scripts/gen-catalog-extra.ts
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "https://www.sefaria.org";

interface Shape {
  section: string;
  title?: string;
  heTitle?: string;
  book?: string;
  heBook?: string;
  length: number;
  isComplex?: boolean;
  chapters?: unknown;
}

/** אורך אמיתי: בלי פרקים ריקים בסוף (בדברים רבה, למשל, פרשות 12–17 ריקות ב-Sefaria) */
function realLength(s: Shape): number {
  if (!Array.isArray(s.chapters) || s.chapters.some((c) => typeof c !== "number" && !Array.isArray(c))) return s.length;
  const filled = (c: unknown): boolean => (Array.isArray(c) ? c.some(filled) : (c as number) > 0);
  let n = s.chapters.length;
  while (n > 0 && !filled(s.chapters[n - 1])) n--;
  return n || s.length;
}

/** ספר "מורכב" (פתיחתא + גוף): לוקחים את הצומת הראשי, שאליו Sefaria מפנה כתובת כמו "Ruth Rabbah 1" */
function mainNode(s: Shape): Shape {
  if (!s.isComplex || !Array.isArray(s.chapters)) return s;
  const body = (s.chapters as Shape[]).find((c) => c.title === s.book);
  if (!body) throw new Error(`לא נמצא גוף הספר ב-${s.book}`);
  return { ...body, title: s.book, heTitle: s.heBook };
}
interface ExtraBook {
  en: string;
  he: string;
  corpus: "TOSEFTA" | "MIDRASH" | "HALAKHA";
  group: string;
  chapters: number;
  aliases?: string[];
}

async function json<T>(url: string): Promise<T> {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url);
    if (r.ok) return (await r.json()) as T;
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
  }
  throw new Error(`נכשל: ${url}`);
}

const SEDER_HE: Record<string, string> = {
  "Seder Zeraim": "סדר זרעים",
  "Seder Moed": "סדר מועד",
  "Seder Nashim": "סדר נשים",
  "Seder Nezikin": "סדר נזיקין",
  "Seder Kodashim": "סדר קדשים",
  "Seder Tahorot": "סדר טהרות",
};

async function tosefta(): Promise<ExtraBook[]> {
  const shapes = await json<Shape[]>(`${BASE}/api/shape/Tosefta`);
  // מהדורת וילנא בלבד (בלי הכפילויות של מהדורת ליברמן), כדי שלכל מסכת יהיה ספר אחד
  return shapes
    .filter((s) => !/\(Lieberman\)/.test(s.title ?? ""))
    .map((s) => ({
      en: s.title!,
      he: s.heTitle!,
      corpus: "TOSEFTA" as const,
      group: SEDER_HE[s.section] ?? s.section,
      chapters: realLength(s),
      aliases: [s.heTitle!.replace(/^תוספתא /, "תוספתא מסכת ")],
    }));
}

async function midrashRabbah(): Promise<ExtraBook[]> {
  const shapes = await json<Shape[]>(`${BASE}/api/shape/Midrash%20Rabbah`);
  const torah = new Set(["Bereshit Rabbah", "Shemot Rabbah", "Vayikra Rabbah", "Bamidbar Rabbah", "Devarim Rabbah"]);
  return shapes.map(mainNode).map((s) => ({
    en: s.title!,
    he: s.heTitle!,
    corpus: "MIDRASH" as const,
    group: torah.has(s.title!) ? "רבות על התורה" : "רבות על חמש המגילות",
    chapters: realLength(s),
  }));
}

interface TocNode {
  category?: string;
  heCategory?: string;
  title?: string;
  heTitle?: string;
  contents?: TocNode[];
}

function findCategory(nodes: TocNode[], name: string): TocNode | null {
  for (const n of nodes) {
    if (n.category === name) return n;
    if (n.contents) {
      const r = findCategory(n.contents, name);
      if (r) return r;
    }
  }
  return null;
}

async function mishnehTorah(): Promise<ExtraBook[]> {
  const toc = await json<TocNode[]>(`${BASE}/api/index`);
  const mt = findCategory(toc, "Mishneh Torah");
  if (!mt) throw new Error("משנה תורה לא נמצא ב-TOC");
  const list: { en: string; group: string }[] = [];
  for (const sefer of mt.contents ?? []) {
    for (const t of sefer.contents ?? []) {
      // רק גוף החיבור (לא נושאי הכלים), ובלי ההקדמות ומניין המצוות
      if (!t.title?.startsWith("Mishneh Torah, ") || sefer.heCategory === "הקדמה") continue;
      list.push({ en: t.title, group: sefer.heCategory ?? "" });
    }
  }
  const out: ExtraBook[] = [];
  for (const [i, x] of list.entries()) {
    const [s] = await json<Shape[]>(`${BASE}/api/shape/${encodeURIComponent(x.en)}`);
    const he = s.heTitle!.replace(/^משנה תורה, /, "");
    out.push({ en: x.en, he: `רמב״ם ${he}`, corpus: "HALAKHA", group: `משנה תורה — ${x.group}`, chapters: realLength(s), aliases: [he, `משנה תורה ${he}`] });
    if (i % 10 === 9) process.stdout.write(".");
  }
  return out;
}

async function shulchanArukh(): Promise<ExtraBook[]> {
  const parts: [string, string, string[]][] = [
    ["Shulchan Arukh, Orach Chayim", "שולחן ערוך אורח חיים", ["אורח חיים", "או״ח"]],
    ["Shulchan Arukh, Yoreh De'ah", "שולחן ערוך יורה דעה", ["יורה דעה", "יו״ד"]],
    ["Shulchan Arukh, Even HaEzer", "שולחן ערוך אבן העזר", ["אבן העזר", "אה״ע"]],
    ["Shulchan Arukh, Choshen Mishpat", "שולחן ערוך חושן משפט", ["חושן משפט", "חו״מ"]],
  ];
  const out: ExtraBook[] = [];
  for (const [en, he, aliases] of parts) {
    const [s] = await json<Shape[]>(`${BASE}/api/shape/${encodeURIComponent(en)}`);
    out.push({ en, he, corpus: "HALAKHA", group: "שולחן ערוך", chapters: realLength(s), aliases });
  }
  return out;
}

async function main() {
  const books: ExtraBook[] = [...(await tosefta()), ...(await midrashRabbah()), ...(await mishnehTorah()), ...(await shulchanArukh())];
  const bad = books.filter((b) => !b.en || !b.he || !(b.chapters > 0));
  if (bad.length) throw new Error(`ספרים פגומים: ${JSON.stringify(bad)}`);
  const file = join(__dirname, "..", "src", "data", "catalog-extra.json");
  writeFileSync(file, JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), source: "Sefaria /api/shape + /api/index", books }, null, 1) + "\n");
  const by = (c: string) => books.filter((b) => b.corpus === c).length;
  console.log(`\n✓ ${books.length} ספרים: תוספתא ${by("TOSEFTA")}, מדרש ${by("MIDRASH")}, הלכה ${by("HALAKHA")} → ${file}`);
}
main();
