// שיעורים והקלטות באתרים אחרים, לפי הפרק או הדף. כתובות שנבדקו: מכון ממרא (קריאה בטעמים), 929 (תורה ונביאים), הדרן (דף יומי).
import { parseUrlRef } from "./refs";

const TANAKH: [string, string, number][] = [
  ["Genesis", "01", 50], ["Exodus", "02", 40], ["Leviticus", "03", 27], ["Numbers", "04", 36], ["Deuteronomy", "05", 34],
  ["Joshua", "06", 24], ["Judges", "07", 21], ["I Samuel", "08a", 31], ["II Samuel", "08b", 24], ["I Kings", "09a", 22], ["II Kings", "09b", 25],
  ["Isaiah", "10", 66], ["Jeremiah", "11", 52], ["Ezekiel", "12", 48], ["Hosea", "13", 14], ["Joel", "14", 4], ["Amos", "15", 9], ["Obadiah", "16", 1], ["Jonah", "17", 4], ["Micah", "18", 7], ["Nahum", "19", 3], ["Habakkuk", "20", 3], ["Zephaniah", "21", 3], ["Haggai", "22", 2], ["Zechariah", "23", 14], ["Malachi", "24", 3],
  ["I Chronicles", "25a", 0], ["II Chronicles", "25b", 0], ["Psalms", "26", 0], ["Job", "27", 0], ["Proverbs", "28", 0], ["Ruth", "29", 0], ["Song of Songs", "30", 0], ["Ecclesiastes", "31", 0], ["Lamentations", "32", 0], ["Esther", "33", 0], ["Daniel", "34", 0], ["Ezra", "35a", 0], ["Nehemiah", "35b", 0],
];
const HADRAN = new Set(["Berakhot", "Shabbat", "Eruvin", "Pesachim", "Shekalim", "Yoma", "Sukkah", "Beitzah", "Rosh Hashanah", "Taanit", "Megillah", "Moed Katan", "Chagigah", "Yevamot", "Ketubot", "Nedarim", "Nazir", "Sotah", "Gittin", "Kiddushin", "Bava Kamma", "Bava Metzia", "Bava Batra", "Sanhedrin", "Makkot", "Shevuot", "Avodah Zarah", "Horayot", "Zevachim", "Menachot", "Chullin", "Bekhorot", "Arakhin", "Temurah", "Keritot", "Meilah", "Tamid", "Niddah"]);

export interface OutsideLink { label: string; hint: string; href: string }

export function outsideLinks(urlRef: string): OutsideLink[] {
  const p = parseUrlRef(urlRef);
  if (!p?.book) return [];
  const section = p.base.split(".")[1] ?? "";
  const i = TANAKH.findIndex(([en]) => en === p.book!.en);
  if (i >= 0) {
    const ch = parseInt(section, 10);
    if (!ch) return [];
    const [, code, len] = TANAKH[i];
    // מכון ממרא מונה מפרק 100 ואילך: a0, a1 … e0
    const file = ch < 100 ? String(ch).padStart(2, "0") : `${"abcdef"[Math.floor(ch / 10) - 10]}${ch % 10}`;
    const out: OutsideLink[] = [{ label: "קריאת הפרק בטעמי המקרא", hint: "מכון ממרא", href: `https://mechon-mamre.org/mp3/t${code}${file}.mp3` }];
    if (len && ch <= len) out.push({ label: "שיעורים ומאמרים על הפרק", hint: "929", href: `https://www.929.org.il/chapter/${TANAKH.slice(0, i).reduce((n, b) => n + b[2], 0) + ch}` });
    return out;
  }
  const daf = section.match(/^(\d+)[ab]$/)?.[1];
  if (p.book.corpus === "BAVLI" && daf && HADRAN.has(p.book.en) && !(p.book.en === "Tamid" && daf === "25"))
    return [{ label: "שיעור ופודקאסט על הדף", hint: "הדרן", href: `https://hadran.org.il/daf/${p.book.en.toLowerCase().replace(/ /g, "-")}-${daf}/` }];
  return [];
}
