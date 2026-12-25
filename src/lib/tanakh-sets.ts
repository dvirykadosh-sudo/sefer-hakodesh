import { localBook, plainText, verseRef } from "./tanakh-local";

/** טווח פסוקים מהתנ״ך השמור. אם משהו חסר, אין מציגים חלק כאילו הוא הכול */
export interface Passage { ref: string; he: string; verses: { n: number; t: string }[] }
export function passage(book: string, c: number, a: number, b: number): Passage | null {
  const ch = localBook(book)?.[c - 1];
  if (!ch || ch.length < b) return null;
  const ref = `${book.replace(/ /g, "_")}.${c}.${a}`;
  return { ref, he: a === b ? verseRef(ref) : `${verseRef(ref)} עד ${verseRef(`${ref.split(".")[0]}.${c}.${b}`).split(", ").pop()}`, verses: ch.slice(a - 1, b).map((h, i) => ({ n: a + i, t: plainText(h) })) };
}
export const psalm = (n: number): Passage | null => { const l = localBook("Psalms")?.[n - 1]?.length; return l ? passage("Psalms", n, 1, l) : null; };

export const PSALM_SETS: { id: string; t: string; s: string; p: number[] }[] = [
  { id: "klali", t: "התיקון הכללי", s: "עשרה מזמורים שקבע רבי נחמן מברסלב", p: [16, 32, 41, 42, 59, 77, 90, 105, 137, 150] },
  { id: "todah", t: "הודיה", s: "אחרי ישועה, ובכל יום", p: [30, 100, 103, 107, 118, 136, 138] },
  { id: "tzara", t: "בשעת צרה", s: "כשקשה וצריך לבקש", p: [3, 13, 20, 22, 86, 130, 142] },
  { id: "bitachon", t: "ביטחון", s: "כשמפחדים או דואגים", p: [23, 27, 46, 62, 91, 121, 131] },
  { id: "teshuva", t: "תשובה", s: "לשוב ולהתחיל שוב", p: [25, 32, 51, 130] },
  { id: "yerushalayim", t: "ירושלים וגאולה", s: "געגועים, חורבן ובניין", p: [48, 84, 122, 125, 126, 137] },
  { id: "bria", t: "הבריאה", s: "שמיים, ים, הרים וחיות", p: [8, 19, 104, 148] },
  { id: "bayit", t: "בית ומשפחה", s: "פרנסה, ילדים ואחווה", p: [127, 128, 133] },
];

/** [מי, מתי ולמה, ספר, פרק, מפסוק, עד פסוק] */
export const TEFILOT: [string, string, string, number, number, number][] = [
  ["עבד אברהם", "ליד הבאר, כשחיפש אישה ליצחק", "Genesis", 24, 12, 14],
  ["יעקב", "בלילה שלפני הפגישה עם עשו", "Genesis", 32, 10, 13],
  ["משה", "אחרי חטא העגל", "Exodus", 32, 11, 13],
  ["משה", "אחרי חטא המרגלים", "Numbers", 14, 13, 19],
  ["משה", "כשביקש להיכנס לארץ", "Deuteronomy", 3, 24, 25],
  ["שמשון", "בין העמודים בעזה", "Judges", 16, 28, 28],
  ["חנה", "הנדר שנדרה כשביקשה ילד", "I Samuel", 1, 11, 11],
  ["חנה", "שירת ההודיה אחרי ששמואל נולד", "I Samuel", 2, 1, 10],
  ["דוד", "אחרי הבשורה שמלכותו תעמוד לדורות", "II Samuel", 7, 18, 29],
  ["שלמה", "כשביקש לב שומע", "I Kings", 3, 6, 9],
  ["שלמה", "בחנוכת בית המקדש, פתיחת התפילה", "I Kings", 8, 23, 30],
  ["אליהו", "בהר הכרמל", "I Kings", 18, 36, 37],
  ["חזקיהו", "כשסנחריב איים על ירושלים", "II Kings", 19, 15, 19],
  ["חזקיהו", "אחרי שהחלים ממחלתו", "Isaiah", 38, 10, 20],
  ["ירמיהו", "אחרי שקנה שדה בזמן המצור", "Jeremiah", 32, 17, 25],
  ["יונה", "ממעי הדג", "Jonah", 2, 3, 10],
  ["חבקוק", "סוף תפילתו: ביטחון גם כשאין יבול", "Habakkuk", 3, 17, 19],
  ["דניאל", "וידוי ובקשה על ירושלים", "Daniel", 9, 4, 19],
  ["נחמיה", "כששמע שחומת ירושלים פרוצה", "Nehemiah", 1, 5, 11],
  ["אסא", "לפני מלחמה מול צבא גדול", "II Chronicles", 14, 10, 10],
  ["יהושפט", "כשכל יהודה עמדה לפני ה׳", "II Chronicles", 20, 6, 12],
];

/** פסוקים קצרים לכרטיסים: [ספר, פרק, פסוק] */
export const CARD_SETS: { id: string; t: string; v: [string, number, number][] }[] = [
  { id: "strength", t: "חיזוק ואומץ", v: [["Joshua", 1, 9], ["Psalms", 27, 14], ["Isaiah", 41, 10], ["Psalms", 121, 2], ["Psalms", 118, 6], ["Deuteronomy", 31, 6], ["Psalms", 56, 4], ["Isaiah", 40, 31]] },
  { id: "kindness", t: "חסד וחברות", v: [["Leviticus", 19, 18], ["Psalms", 133, 1], ["Proverbs", 27, 17], ["Proverbs", 17, 17], ["Micah", 6, 8], ["Proverbs", 3, 27], ["Zechariah", 7, 9], ["Proverbs", 15, 1]] },
  { id: "joy", t: "שמחה והודיה", v: [["Psalms", 118, 24], ["Psalms", 100, 2], ["Psalms", 126, 5], ["Proverbs", 17, 22], ["Psalms", 97, 11], ["Psalms", 118, 1], ["Psalms", 150, 6], ["Psalms", 104, 24]] },
  { id: "study", t: "לימוד וחכמה", v: [["Psalms", 119, 18], ["Psalms", 119, 97], ["Proverbs", 1, 8], ["Proverbs", 2, 6], ["Psalms", 119, 105], ["Proverbs", 3, 18], ["Deuteronomy", 33, 4], ["Psalms", 111, 10]] },
];
export const cardVerse = ([b, c, v]: [string, number, number]) => passage(b, c, v, v);
