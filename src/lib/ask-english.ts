// שאלות באנגלית: שמות ספרים, מפרשים ומילות שאלה נפוצות מתורגמים לשאלה עברית שהמנוע מכיר.
import { BOOKS } from "./catalog";
import { knownCommentators } from "./commentators";
import { toHebrewNumeral } from "./refs";

const BOOK_ALIASES: Record<string, string> = { bereshit: "Genesis", shemot: "Exodus", vayikra: "Leviticus", bamidbar: "Numbers", devarim: "Deuteronomy", psalm: "Psalms", tehillim: "Psalms", tehilim: "Psalms", mishlei: "Proverbs", kohelet: "Ecclesiastes", brachot: "Berakhot", berachot: "Berakhot", brachos: "Berakhot", shabbos: "Shabbat", taanis: "Taanit", "pirkei avot": "Pirkei Avot", avot: "Pirkei Avot", "ethics of the fathers": "Pirkei Avot", isaiah: "Isaiah" };
const NAME_ALIASES: Record<string, string> = { maimonides: "Rambam", nachmanides: "Ramban", nahmanides: "Ramban", tosafos: "Tosafot", tosfos: "Tosafot", seforno: "Sforno", onkelos: "Onkelos", rashi: "Rashi" };
/** ביטויים שלמים. הסדר חשוב: ארוכים קודם */
const PHRASES: [RegExp, string][] = [
  [/\b(today'?s )?daf yomi\b/, "הדף היומי"], [/\b(this week'?s )?(weekly )?(torah portion|parasha|parsha)\b/, "פרשת השבוע"],
  [/\b(shabbat|shabbos) times\b|\bcandle lighting\b/, "זמני שבת"], [/\b(daily )?zmanim\b|\btimes of (the )?day\b/, "זמני היום"],
  [/\b(what is )?(the|today'?s) hebrew date( today)?\b/, "מה התאריך העברי"], [/\b(counting (of )?the )?omer\b/, "ספירת העומר"], [/\bsurprise me\b|\brandom\b/, "הפתע אותי"],
  [/\bbeit shammai\b/, "בית שמאי"], [/\bbeit hillel\b/, "בית הלל"], [/\brabbi akiva\b/, "רבי עקיבא"],
  [/\brosh hashanah?\b(?! \d)/, "ראש השנה"], [/\byom kippur\b/, "יום כיפור"], [/\bsukkot\b/, "סוכות"], [/\bhanukkah\b|\bchanukah\b/, "חנוכה"], [/\bpurim\b/, "פורים"], [/\bpassover\b|\bpesach\b(?! \d)/, "פסח"], [/\bshavuot\b/, "שבועות"],
  [/\btefillin\b|\bphylacteries\b/, "תפילין"], [/\brepentance\b|\bteshuvah?\b/, "תשובה"], [/\bcharity\b|\btzedakah?\b/, "צדקה"], [/\bprayer\b/, "תפילה"], [/\bshema\b/, "קריאת שמע"], [/\bhonou?ring (your |one'?s )?parents\b/, "כיבוד אב ואם"], [/\bcreation\b/, "בריאת העולם"], [/\bsabbath\b/, "שבת"], [/\bpeace\b/, "שלום"], [/\blove\b/, "אהבה"], [/\bfaith\b/, "אמונה"], [/\bkosher\b/, "כשרות"], [/\bredemption\b/, "גאולה"], [/\bmessiah\b/, "משיח"], [/\bangels?\b/, "מלאכים"],
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
let books: [string, string][] | null = null;
function bookTable(): [string, string][] {
  if (books) return books;
  const he = new Map(BOOKS.map((b) => [b.en, b]));
  const out: [string, string][] = [];
  const label = (b: (typeof BOOKS)[number]) => (b.corpus === "BAVLI" ? `מסכת ${b.he}` : b.he);
  for (const b of BOOKS) if (!out.some(([k]) => k === b.en.toLowerCase())) out.push([b.en.toLowerCase(), label(b)]);
  for (const [k, en] of Object.entries(BOOK_ALIASES)) if (he.has(en)) out.push([k, label(he.get(en)!)]);
  return (books = out.sort((a, b) => b[0].length - a[0].length));
}

export const isEnglish = (q: string) => /[a-z]{2}/i.test(q) && !/[א-ת]/.test(q);

/** מחזיר שאלה בעברית, או null כשלא זוהה דבר מוכר (ואז השאלה נשארת כמו שהיא) */
export function englishToHebrew(q: string): string | null {
  if (!isEnglish(q)) return null;
  let s = ` ${q.toLowerCase().replace(/[?!,;"“”]/g, " ").replace(/’/g, "'").replace(/\s+/g, " ").trim()} `;
  const head: string[] = [];
  const found: string[] = [];
  const dispute = /\b(dispute|disagree|difference|differ)\b/.test(s);
  for (const [en, he] of [...Object.entries(NAME_ALIASES).map(([a, en]) => [a, knownCommentators().find((k) => k.en === en)?.he ?? ""]), ...knownCommentators().filter((k) => k.en.length > 2).map((k) => [k.en.toLowerCase(), k.he])].sort((a, b) => b[0].length - a[0].length)) {
    const re = new RegExp(`\\b${esc(en)}\\b`);
    if (he && re.test(s)) {
      s = s.replace(re, " ");
      if (!head.includes(he)) head.push(he);
    }
  }
  for (const [en, he] of bookTable()) {
    const m = s.match(new RegExp(`\\b${esc(en)}\\b(?:\\s+(?:chapter\\s+|daf\\s+|page\\s+)?(\\d{1,3})([ab])?(?:\\s*(?:[:.]|verse)\\s*(\\d{1,3}))?)?`));
    if (!m) continue;
    // "shabbat" בלי מספר הוא נושא, לא מסכת
    if (!m[1] && PHRASES.some(([re]) => re.exec(s)?.[0].includes(en))) continue;
    s = s.replace(m[0], " ");
    const n = (x: string) => toHebrewNumeral(Number(x), false);
    found.push([he, m[1] && n(m[1]), m[2] && `עמוד ${m[2] === "a" ? "א" : "ב"}`, m[3] && n(m[3])].filter(Boolean).join(" "));
    break;
  }
  for (const [re, he] of PHRASES) if (re.test(s)) { s = s.replace(re, " "); found.push(he); }
  if (!head.length && !found.length) return null;
  if (dispute && head.length > 1) return `מחלוקת ${head.join(" ו")}${found.length ? ` ${found.join(" ")}` : ""}`;
  return [head.join(" ו"), head.length && found.length ? "על" : "", found.join(" ")].filter(Boolean).join(" ");
}
