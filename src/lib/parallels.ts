// סיפורים שמופיעים פעמיים בתנ״ך, זה מול זה, מתוך הנוסח ששמור אצלנו. היישור וההבדלים מחושבים, לא מוקלדים.
import { localBook, plainText, TANAKH, verseRef } from "./tanakh-local";

type Range = [book: string, c1: number, v1: number, c2: number, v2: number];
export const PARALLELS: { id: string; he: string; note: string; a: Range; b: Range }[] = [
  { id: "dibrot", he: "עשרת הדיברות", note: "ביתרו ובוואתחנן", a: ["Exodus", 20, 1, 20, 14], b: ["Deuteronomy", 5, 6, 5, 18] },
  { id: "shirat-david", he: "שירת דוד", note: "בסוף שמואל ובתהילים י״ח", a: ["II Samuel", 22, 1, 22, 51], b: ["Psalms", 18, 1, 18, 51] },
  { id: "acharit", he: "חזון אחרית הימים", note: "ישעיהו ומיכה", a: ["Isaiah", 2, 2, 2, 4], b: ["Micah", 4, 1, 4, 3] },
  { id: "kasher", he: "החיות הטהורות", note: "בשמיני ובראה", a: ["Leviticus", 11, 2, 11, 20], b: ["Deuteronomy", 14, 4, 14, 20] },
  { id: "gilboa", he: "קרב הגלבוע", note: "מות שאול ובניו", a: ["I Samuel", 31, 1, 31, 13], b: ["I Chronicles", 10, 1, 10, 12] },
  { id: "yerushalayim", he: "דוד נעשה מלך על כל ישראל", note: "חברון וכיבוש ירושלים", a: ["II Samuel", 5, 1, 5, 10], b: ["I Chronicles", 11, 1, 11, 9] },
  { id: "aron", he: "העלאת הארון", note: "עד בית עובד אדום", a: ["II Samuel", 6, 2, 6, 11], b: ["I Chronicles", 13, 6, 13, 14] },
  { id: "natan", he: "נבואת נתן לדוד", note: "על בית המקדש ובית דוד", a: ["II Samuel", 7, 1, 7, 29], b: ["I Chronicles", 17, 1, 17, 27] },
  { id: "mifkad", he: "מפקד העם וגורן ארונה", note: "מקום המזבח", a: ["II Samuel", 24, 1, 24, 25], b: ["I Chronicles", 21, 1, 21, 27] },
  { id: "hodu", he: "הודו לה׳ קראו בשמו", note: "ביום העלאת הארון ובתהילים ק״ה", a: ["I Chronicles", 16, 8, 16, 22], b: ["Psalms", 105, 1, 105, 15] },
  { id: "shiru", he: "שירו לה׳ כל הארץ", note: "ביום העלאת הארון ובתהילים צ״ו", a: ["I Chronicles", 16, 23, 16, 33], b: ["Psalms", 96, 1, 96, 13] },
  { id: "naval", he: "אמר נבל בלבו", note: "שני מזמורים כמעט זהים", a: ["Psalms", 14, 1, 14, 7], b: ["Psalms", 53, 1, 53, 7] },
  { id: "shlomo", he: "תפילת שלמה", note: "בחנוכת בית המקדש", a: ["I Kings", 8, 12, 8, 50], b: ["II Chronicles", 6, 1, 6, 39] },
  { id: "sheva", he: "מלכת שבא", note: "ועושרו של שלמה", a: ["I Kings", 10, 1, 10, 25], b: ["II Chronicles", 9, 1, 9, 24] },
  { id: "pilug", he: "חלוקת הממלכה", note: "רחבעם וירבעם בשכם", a: ["I Kings", 12, 1, 12, 24], b: ["II Chronicles", 10, 1, 11, 4] },
  { id: "sancheriv", he: "חזקיהו וסנחריב", note: "התפילה והישועה", a: ["II Kings", 19, 1, 19, 37], b: ["Isaiah", 37, 1, 37, 38] },
  { id: "churban", he: "חורבן ירושלים", note: "בסוף מלכים ובסוף ירמיהו", a: ["II Kings", 24, 18, 25, 21], b: ["Jeremiah", 52, 1, 52, 27] },
  { id: "olim", he: "רשימת העולים מבבל", note: "עזרא ונחמיה", a: ["Ezra", 2, 1, 2, 70], b: ["Nehemiah", 7, 6, 7, 72] },
];

/** מילה: 0 זהה, 1 כתיב שונה (מלא או חסר), 2 מילה אחרת */
export type Word = [text: string, diff: 0 | 1 | 2];
export interface PRow { a?: { ref: string; he: string; words: Word[] }; b?: { ref: string; he: string; words: Word[] } }
interface V { ref: string; he: string; w: string[]; k: string[]; x: string[] }

const bare = (s: string) => s.replace(/[֑-ׇ]/g, "").replace(/[^א-ת]/g, "");
const loose = (s: string) => bare(s).replace(/[וי]/g, "") || bare(s);
function load([book, c1, v1, c2, v2]: Range): V[] {
  const out: V[] = [], text = localBook(book) ?? [];
  for (let c = c1; c <= c2; c++) (text[c - 1] ?? []).forEach((h, i) => {
    if ((c === c1 && i + 1 < v1) || (c === c2 && i + 1 > v2)) return;
    const w = plainText(h).replace(/־/g, "־ ").split(" ").filter((x) => bare(x)), ref = `${book.replace(/ /g, "_")}.${c}.${i + 1}`;
    out.push({ ref, he: verseRef(ref).split(" ").slice(-2).join(" "), w, k: w.map(loose), x: w.map(bare) });
  });
  return out;
}
/** תת־סדרה משותפת ארוכה ביותר, כזוגות מקומות */
function lcs(a: string[], b: string[]): [number, number][] {
  const t = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) if (a[i] === b[j]) out.push([i++, j++]); else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  return out;
}
/** פסוק מול פסוק לפי הדמיון, ובתוכם מילה מול מילה */
export function align(p: (typeof PARALLELS)[number]): { rows: PRow[]; same: number; total: number } {
  const A = load(p.a), B = load(p.b), sim = A.map((x) => B.map((y) => (2 * lcs(x.k, y.k).length) / (x.k.length + y.k.length)));
  const t = Array.from({ length: A.length + 1 }, () => new Float64Array(B.length + 1));
  const score = (i: number, j: number) => (sim[i][j] >= 0.25 ? sim[i][j] : -1);
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) t[i][j] = Math.max(t[i + 1][j], t[i][j + 1], t[i + 1][j + 1] + score(i, j));
  const rows: PRow[] = [];
  let same = 0, total = 0;
  const side = (v: V, w: Word[]) => ({ ref: v.ref, he: v.he, words: w }), alone = (v: V) => side(v, v.w.map((x) => [x, 2]));
  for (let i = 0, j = 0; i < A.length || j < B.length; ) {
    if (i < A.length && j < B.length && score(i, j) > 0 && t[i][j] === t[i + 1][j + 1] + score(i, j)) {
      const wa: Word[] = A[i].w.map((x) => [x, 2]), wb: Word[] = B[j].w.map((x) => [x, 2]);
      for (const [m, n] of lcs(A[i].k, B[j].k)) { const d = A[i].x[m] === B[j].x[n] ? 0 : 1; wa[m][1] = d; wb[n][1] = d; same++; }
      total += Math.max(wa.length, wb.length);
      rows.push({ a: side(A[i++], wa), b: side(B[j++], wb) });
    } else if (j >= B.length || (i < A.length && t[i][j] === t[i + 1][j])) { total += A[i].w.length; rows.push({ a: alone(A[i++]) }); }
    else { total += B[j].w.length; rows.push({ b: alone(B[j++]) }); }
  }
  return { rows, same, total };
}
export const rangeHe = ([book, c1, v1, c2, v2]: Range) => {
  const he = TANAKH.find((b) => b.en === book)?.he ?? book, ref = (c: number, v: number) => verseRef(`${book.replace(/ /g, "_")}.${c}.${v}`).slice(he.length + 1);
  return `${he} ${ref(c1, v1)} עד ${c1 === c2 ? ref(c2, v2).split(", ")[1] : ref(c2, v2)}`;
};
