import type { Book } from "./catalog";
import { bookAuthor } from "../data/authors";

/** תקופת החיבור לציר הזמן: סדר, כותרת וקבוצה. לתנ״ך לפי המסורת, בלי שנה */
const T: [RegExp, number, string][] = [
  [/יציאת מצרים|לפי המסורה/, 1, "דור המדבר"], [/כניסה לארץ/, 2, "כניסה לארץ"], [/השופטים/, 3, "ימי השופטים"], [/ימי דוד/, 4, "ימי דוד"], [/ראשית המלוכה/, 5, "ראשית המלוכה"], [/חזקיהו/, 6, "ימי חזקיהו"], [/בית ראשון/, 7, "סוף בית ראשון"], [/בית שני|שיבת ציון/, 8, "ראשית בית שני"],
];
export function bookWhen(b: Book): { at: number; label: string } {
  const era = bookAuthor(b).era;
  if (b.corpus === "TANAKH") { const t = T.find(([r]) => r.test(era)); return { at: t?.[1] ?? 8, label: t?.[2] ?? "ראשית בית שני" }; }
  const y = era.match(/\d{4}|שנת (\d{3})/), c = era.match(/המאה ה-(\d+)/);
  if (y) { const n = Number(y[1] ?? y[0]); return { at: n, label: /סביבות/.test(era) ? `סביב ${n}` : String(n) }; }
  if (c) { const n = Number(c[1]); return { at: n * 100 - (/ראשית|הראשונה/.test(era) ? 85 : /סוף/.test(era) ? 5 : 50), label: `${/ראשית/.test(era) ? "ראשית " : /סוף/.test(era) ? "סוף " : ""}המאה ה־${n}` }; }
  if (/סוף תקופת התנאים/.test(era)) return { at: 230, label: "סוף ימי התנאים" };
  if (/התנאים/.test(era)) return { at: 210, label: "דברי התנאים" };
  return { at: 450, label: "ימי האמוראים ואחריהם" };
}

/** היכן נכתב, כשידוע */
export function bookPlace(b: Book): string | null {
  const a = bookAuthor(b).author;
  if (b.corpus === "MISHNAH") return "הגליל";
  if (b.corpus === "BAVLI") return "בבל";
  if (b.corpus === "YERUSHALMI") return "טבריה";
  if (b.corpus === "TANAKH" || b.corpus === "TOSEFTA") return null;
  return ([[/הרמב״ם/, "פוסטאט, מצרים"], [/קארו/, "צפת"], [/קורדובירו|אזכרי/, "צפת"], [/בעל הטורים/, "טולדו, ספרד"], [/לוצאטו/, "אמסטרדם"], [/החפץ חיים/, "ראדין"], [/אבן פקודה/, "סרגוסה, ספרד"], [/יהודה הלוי/, "ספרד"], [/המהר״ל/, "פראג"], [/יונה גירונדי/, "ספרד"], [/ארץ ישראל/, "ארץ ישראל"], [/מלאדי/, "רוסיה הלבנה"], [/מברסלב/, "ברסלב"], [/גאנצפריד/, "אונגוואר"], [/דנציג/, "וילנא"], [/פאפו/, "סיליסטרה"]] as [RegExp, string][]).find(([r]) => r.test(a))?.[1] ?? null;
}

const PER: Record<string, number> = { TANAKH: 5, MISHNAH: 7, BAVLI: 20, YERUSHALMI: 45, TOSEFTA: 10, MIDRASH: 15, HALAKHA: 8, MACHSHAVA: 15 };
/** זמן קריאה משוער לספר שלם, בדקות */
export const bookMinutes = (b: Book, sections: number) => sections * PER[b.corpus];
export const TIME_BANDS = [["quarter", "עד רבע שעה", 15], ["evening", "ערב אחד", 180], ["month", "חודש", 1200]] as const;
export type Band = (typeof TIME_BANDS)[number][0];
export const inBand = (min: number, band: Band) => { const i = TIME_BANDS.findIndex((t) => t[0] === band); return min <= TIME_BANDS[i][2] && min > (i ? TIME_BANDS[i - 1][2] : 0); };

const core = (he: string) => he.replace(/^(תוספתא|תנחומא|עין יעקב|זוהר) /, "").replace(/ רבה$/, "");
/** ספרים קשורים: אותה מסכת או אותו ספר בתחומים אחרים, ואחריהם שכנים מן הקבוצה */
export function relatedBooks(b: Book, all: Book[]): Book[] {
  const c = core(b.he), same = all.filter((x) => x.en !== b.en && core(x.he) === c), group = all.filter((x) => x.corpus === b.corpus && x.group === b.group), i = group.findIndex((x) => x.en === b.en);
  const near = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map((d) => group[i + d]).filter((x): x is Book => !!x);
  return [...new Set([...same, ...near])].slice(0, 14);
}
