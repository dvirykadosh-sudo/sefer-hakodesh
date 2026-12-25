// כל התנ״ך ששמור אצלנו (scripts/gen-tanakh.mjs), וחיפושים שנעשים עליו בלי רשת.
import fs from "node:fs";
import path from "node:path";
import { BOOKS } from "./catalog";
import { gematria } from "./lashon";
import { heRefFromUrl, toHebrewNumeral } from "./refs";
import { stripHtml } from "./text-utils";

/** כמו normalizeHebrew, אבל שם ה׳ נשאר בכתיבו, כדי שגימטריה וראשי תיבות יהיו נכונים */
const norm = (s: string) => stripHtml(s).replace(/[־׀׃׆]/g, " ").replace(/[֑-ׇ\u034f\u200c-\u200f]/g, "").replace(/(^|\s)([ולבכמש]?)ה['׳](?=\s|$)/g, "$1$2יהוה").replace(/[^א-ת ]/g, " ").replace(/[ךםןףץ]/g, (c) => FINAL[c]).replace(/\s+/g, " ").trim();
const FINAL: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
const fin = (w: string) => w.replace(/[כמנפצ]$/, (c) => ({ כ: "ך", מ: "ם", נ: "ן", פ: "ף", צ: "ץ" })[c]!);
const DIR = path.join(process.cwd(), "content", "tanakh");
const books = new Map<string, string[][] | null>();
/** פרקי הספר כפי שנשמרו, או null אם אינו שמור */
export function localBook(en: string): string[][] | null {
  if (!books.has(en)) {
    try { books.set(en, JSON.parse(fs.readFileSync(path.join(DIR, `${en.replace(/ /g, "_")}.json`), "utf8")) as string[][]); } catch { books.set(en, null); }
  }
  return books.get(en) ?? null;
}

interface Row { ref: string; b: number; html: string; words: string[] }
export const TANAKH = BOOKS.filter((b) => b.corpus === "TANAKH");
/** מה שנקרא: הכתיב בסוגריים רגילים יורד, הקרי נשאר, וסימני הפרשיות יורדים */
export const plainText = (html: string) => stripHtml(html.replace(/<span class="(?:mam-kq-k|k-velo-q[^"]*)">[\s\S]*?<\/span>/g, "").replace(/<span class="mam-spi[^"]*">[^<]*<\/span>/g, "").replace(/<sup[\s\S]*?<\/sup>|<i class="footnote">[\s\S]*?<\/i>/g, "").replace(/&nbsp;|&thinsp;/g, " ")).replace(/[׀[\]{}]/g, " ").replace(/\s+/g, " ").trim();
let rows: Row[] | null = null;
function all(): Row[] {
  return (rows ??= TANAKH.flatMap((b, i) => (localBook(b.en) ?? []).flatMap((c, ci) => c.map((html, vi) => {
    const text = plainText(html);
    return { ref: `${b.en.replace(/ /g, "_")}.${ci + 1}.${vi + 1}`, b: i, html: text, words: norm(text.replace(/־/g, " ")).split(" ").filter(Boolean) };
  }))));
}

export interface Verse { ref: string; he: string; text: string; note?: string }
const verse = (r: Row, note?: string): Verse => ({ ref: r.ref, he: verseRef(r.ref), text: r.html, ...(note ? { note } : {}) });
export const verseRef = (ref: string) => `${heRefFromUrl(ref.replace(/\.\d+$/, ""))}, ${toHebrewNumeral(Number(ref.split(".").pop()))}`;
export interface Result { total: number; verses: Verse[]; books?: { he: string; n: number }[]; note?: string }
const MAX = 40;
const cut = (hits: Row[], note?: string): Result => ({ total: hits.length, verses: hits.slice(0, MAX).map((r) => verse(r)), note });
const letters = (q: string) => norm(q).replace(/[^א-ת]/g, "");
/** ירושלים כתובה בתנ״ך כמעט תמיד בלי יו״ד */
const tokens = (q: string) => norm(q.replace(/־/g, " ")).split(" ").filter(Boolean).map((w) => w.replace(/ירושלימ$/, "ירושלמ"));
const same = (c: string) => FINAL[c] ?? c;

/** ראשי תיבות (או סופי תיבות) רצופים בתוך פסוק אחד */
export function byInitials(q: string, last = false): Result {
  const k = [...letters(q)].map(same).join("");
  if (k.length < 3) return { total: 0, verses: [], note: "צריך לפחות שלוש אותיות." };
  const hits: [Row, number][] = [];
  for (const r of all()) {
    const at = r.words.map((w) => same(last ? w[w.length - 1] : w[0])).join("").indexOf(k);
    if (at >= 0) hits.push([r, at]);
  }
  return { total: hits.length, verses: hits.slice(0, MAX).map(([r, at]) => verse(r, r.words.slice(at, at + k.length).map(fin).join(" "))) };
}

/** פסוקים שמתחילים באות הראשונה של השם ונגמרים באחרונה */
export function byName(q: string): Result {
  const k = letters(q);
  if (k.length < 2) return { total: 0, verses: [], note: "צריך שם של שתי אותיות לפחות." };
  const [a, z] = [same(k[0]), same(k[k.length - 1])];
  const hits = all().filter((r) => r.words.length > 1 && same(r.words[0][0]) === a && same(r.words[r.words.length - 1].slice(-1)) === z);
  return cut(hits.sort((x, y) => x.words.length - y.words.length), "הקצרים קודם.");
}

/** פסוקים ששווים בגימטריה למילה, לשם או למספר */
export function byGematria(q: string): Result {
  const n = /^\s*\d+\s*$/.test(q) ? Number(q) : gematria(q);
  if (!n) return { total: 0, verses: [], note: "כתבו מילה או מספר." };
  return cut(all().filter((r) => gematria(r.words.join("")) === n), `הערך הוא ${n.toLocaleString("he-IL")}.`);
}

/** פסוק מתוך זיכרון חלקי: כמה שיותר מהמילים, בכל סדר */
export function byMemory(q: string): Result {
  const t = [...new Set(tokens(q))].filter((x) => x.length > 1);
  if (!t.length) return { total: 0, verses: [], note: "כתבו כמה מילים שאתם זוכרים." };
  const scored: [Row, number][] = [];
  for (const r of all()) {
    let s = 0;
    for (const w of t) s += r.words.includes(w) ? 3 : r.words.some((x) => x.length > w.length && x.length <= w.length + 2 && x.endsWith(w)) ? 2 : w.length > 2 && r.words.some((x) => x.includes(w)) ? 1 : 0;
    if (s >= t.length * 1.5) scored.push([r, s / (t.length * 3) - r.words.length / 1000]);
  }
  scored.sort((a, b) => b[1] - a[1]);
  return { total: scored.length, verses: scored.slice(0, 20).map(([r]) => verse(r)), note: scored.length ? "הקרוב ביותר ראשון." : undefined };
}

/** שתי מילים באותו פסוק, בכל סדר, עד מרחק נתון */
export function byDistance(q: string, max: number): Result {
  const t = tokens(q);
  if (t.length < 2) return { total: 0, verses: [], note: "כתבו שתי מילים." };
  const hit = (x: string, w: string) => x === w || (x.length <= w.length + 2 && x.endsWith(w));
  return cut(all().filter((r) => {
    const a = r.words.flatMap((x, i) => (hit(x, t[0]) ? [i] : [])), b = r.words.flatMap((x, i) => (hit(x, t[1]) ? [i] : []));
    return a.some((i) => b.some((j) => i !== j && Math.abs(i - j) <= max));
  }));
}

/** כמה פעמים מופיעה המילה בכל ספר (גם עם אות שימוש לפניה), והפסוקים הראשונים */
export function wordMap(q: string): Result {
  const w = tokens(q)[0] ?? "";
  if (w.length < 2) return { total: 0, verses: [], note: "כתבו מילה אחת." };
  const n = TANAKH.map(() => 0), hits: Row[] = [];
  for (const r of all()) {
    const c = r.words.filter((x) => x === w || (x.length <= w.length + 2 && x.endsWith(w) && /^[ובכלמשה]+$/.test(x.slice(0, -w.length)))).length;
    if (c) { n[r.b] += c; hits.push(r); }
  }
  return { ...cut(hits), total: n.reduce((a, b) => a + b, 0), books: TANAKH.map((b, i) => ({ he: b.he, n: n[i] })) };
}

/** בדיקת ציטוט: מדביקים משפט ומקבלים את הפסוק שממנו נלקח, ואת המילים ששונות */
export function checkQuote(q: string): Result {
  const t = tokens(q);
  if (t.length < 2) return { total: 0, verses: [], note: "הדביקו לפחות שתי מילים." };
  const s = ` ${t.join(" ")} `, exact = all().filter((r) => ` ${r.words.join(" ")} `.includes(s));
  if (exact.length) return cut(exact, "הציטוט מדויק, מילה במילה.");
  const near = byMemory(q), best = near.verses[0];
  if (!best) return { total: 0, verses: [], note: "לא מצאנו פסוק כזה. אולי המקור אינו בתנ״ך." };
  const have = new Set(tokens(best.text)), off = t.filter((w) => !have.has(w));
  return { total: 1, verses: near.verses.slice(0, 3), note: off.length ? `אינו זהה. לא נמצאו בפסוק הקרוב: ${off.map(fin).join(", ")}.` : "כל המילים נמצאות בפסוק, אבל בסדר אחר או בהשמטה." };
}

/** הפסוק הראשון של פרק, להצצה לפרק הבא */
export const firstVerse = (en: string, chapter: number): string | null => { const h = localBook(en)?.[chapter - 1]?.[0]; return h ? plainText(h) : null; };
/** פרק שלם, במבנה ש-/api/texts מחזיר */
export const localChapter = (en: string, chapter: number): string[] | null => localBook(en)?.[chapter - 1] ?? null;
