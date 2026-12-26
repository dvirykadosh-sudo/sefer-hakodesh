import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { EIGHT, KUZARI, MESILLAT_Q, MOREH, ORCHOT_DO, TESHUVA_DO } from "@/data/musar";
import { hebNumeral } from "./story-labels";
const mem = new Map<string, unknown>();
/** טקסט שמור: מסילת ישרים, אורחות צדיקים, שמונה פרקים, שערי תשובה, איגרת הרמב״ן, ספר החינוך */
export function musarText<T = string[][]>(n: string): T {
  if (!mem.has(n)) mem.set(n, JSON.parse(gunzipSync(readFileSync(join(process.cwd(), "content", "musar", `${n}.json.gz`))).toString("utf8")));
  return mem.get(n) as T;
}
export interface Lesson { t: string; sub?: string; text: string[]; explain?: string[]; q?: string; act?: string; href?: string }
export interface Course { id: string; t: string; d: string; unit: string; n: number; credit: string }
const CC0 = "מהדורה מנוקדת של Sefaria, CC0";
export const COURSES: Course[] = [
  { id: "mesillat", t: "מסילת ישרים בתשעים יום", d: "הספר כולו, קטע ביום, ובסופו שאלה אחת לחשוב עליה.", unit: "יום", n: 90, credit: CC0 },
  { id: "orchot", t: "אורחות צדיקים", d: "שער לשבוע, ותרגיל אחד שעושים בפועל.", unit: "שבוע", n: 28, credit: "מהדורה מנוקדת, Sefaria, רישיון CC BY-SA" },
  { id: "teshuva", t: "שערי תשובה לאלול", d: "השער הראשון של רבנו יונה בשלושים ימים, עם מעשה קטן לכל יום.", unit: "יום", n: 30, credit: CC0 },
  { id: "shmona", t: "שמונה פרקים לרמב״ם", d: "כל פרק בלשון פשוטה, ואחריו המקור.", unit: "פרק", n: 8, credit: "ויקיטקסט, נחלת הכלל" },
  { id: "kuzari", t: "ספר הכוזרי", d: "סיכום לכל אחד מחמשת המאמרים ושאלה לדיון.", unit: "מאמר", n: 5, credit: "" },
  { id: "moreh", t: "מורה נבוכים למתחילים", d: "עשרה נושאים, כל אחד בפסקה אחת ובקישור לפרק.", unit: "נושא", n: 10, credit: "" },
];
/** חלוקה של קטעים לימים לפי אורך, בלי לחתוך קטע */
export function byLength<T>(l: T[], n: number, len: (x: T) => number): T[][] {
  const total = l.reduce((s, x) => s + len(x), 0), out: T[][] = [[]]; let sum = 0;
  l.forEach((x, i) => { const cur = out[out.length - 1]; if (cur.length && out.length < n && (sum + len(x) / 2 > (total * out.length) / n || l.length - i <= n - out.length)) out.push([x]); else cur.push(x); sum += len(x); });
  return out;
}
let days: { c: number; t: string }[][] | null = null;
export function lesson(id: string, n: number): Lesson | null {
  const c = COURSES.find((x) => x.id === id); if (!c || !(n >= 1 && n <= c.n)) return null;
  if (id === "mesillat") {
    days ??= byLength(musarText("mesillat").flatMap((ch, i) => ch.map((t) => ({ c: i, t }))), 90, (x) => x.t.length);
    const d = days[n - 1], ch = d[d.length - 1].c, first = days.findIndex((x) => x[x.length - 1].c === ch), q = MESILLAT_Q[ch], name = (k: number) => (k ? `פרק ${hebNumeral(k)}` : "ההקדמה");
    return { t: d[0].c === ch ? name(ch) : `${name(d[0].c)} ו${name(ch)}`, text: d.map((x) => x.t), q: q[(n - 1 - first) % q.length], href: ch ? `/study/Mesillat_Yesharim.${ch}` : undefined };
  }
  if (id === "orchot") return { t: `שער ${ORCHOT_DO[n - 1][0]}`, text: musarText("orchot")[n - 1], act: ORCHOT_DO[n - 1][1], href: `/study/Orchot_Tzadikim.${n}` };
  if (id === "teshuva") { const p = byLength(musarText("teshuva")[0], 30, (x) => x.length)[n - 1]; return { t: `${hebNumeral(n)} באלול`, text: p, act: TESHUVA_DO[n - 1] }; }
  if (id === "shmona") return { t: EIGHT[n - 1].t, explain: EIGHT[n - 1].p, text: musarText("eight")[n - 1], q: EIGHT[n - 1].q, href: `/study/Eight_Chapters.${n}` };
  if (id === "kuzari") return { t: KUZARI[n - 1].t, explain: KUZARI[n - 1].p, text: [], q: KUZARI[n - 1].q, href: `/study/Kuzari.${n}` };
  const m = MOREH[n - 1]; return { t: m.t, explain: [m.p], text: [], q: m.q, href: `/study/Guide_for_the_Perplexed,_Part_${m.r[0]}.${m.r[1]}` };
}
const bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, "");
export interface Taam { n: number; t: string; text: string[]; root: number; prev: boolean }
/** ספר החינוך: כותרת המצווה והפסקה שבה הטעם ("משרשי המצווה") */
export function taam(n: number): Taam | null {
  const x = musarText("chinukh")[n - 1]; if (!x) return null;
  const h = /^(.{4,140}?)\s[–-]\s/.exec(x[0])?.[1] ?? x[0].split(/[.,:]/)[0].slice(0, 120);
  let root = x.findIndex((p) => /^.{0,25}(שרש|שורש)/.test(bare(p))); if (root < 0) root = x.findIndex((p) => /(שרש|שורש)/.test(bare(p)));
  const back = root < 0 ? x.findIndex((p) => /כבר (כתב|אמר)|כתבתי (למעלה|ב)/.test(bare(p))) : -1;
  return { n, t: h, text: x, root: root < 0 ? back : root, prev: root < 0 && back >= 0 };
}
export const TAAMIM = 613;
