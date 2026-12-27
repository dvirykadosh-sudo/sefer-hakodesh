import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { kitText, type KitText } from "./kit-text";
import { editDistance } from "./lashon";
import { toHebrewNumeral } from "./refs";
import { seifText } from "./shulchan-local";
/** מאגר הידע: מושגים, טעמי מנהגים, ״מתי מותר״ ומצבים בחיים. הקבצים ב-content/know, והבדיקה: npm run check:know */
export type KnowKind = "concept" | "why" | "when" | "mood" | "do";
export interface Know { c: KnowKind; g: string; t: string; x: string; ref: string; kw: string; ok?: string; no?: string; sides?: [string, string][]; words?: string[]; refs?: string[] }
const rows = (f: string): { g: string; l: string[] }[] => { let g = ""; return readFileSync(join(process.cwd(), "content", "know", `${f}.txt`), "utf8").split(/\r?\n/).flatMap((s) => { if (s.startsWith("# ")) { g = s.slice(2).trim(); return []; } return s.trim() ? [{ g, l: s.split("|").map((x) => x.trim()) }] : []; }); };
let data: Know[] | null = null;
export function allKnow(): Know[] {
  if (data) return data;
  const base = (c: KnowKind, f: string) => rows(f).map(({ g, l }): Know => ({ c, g, t: l[0], x: l[1], ref: l[2] ?? "", kw: l[3] ?? "" }));
  return (data = [
    ...base("concept", "concepts"),
    ...base("why", "why").map((k) => ({ ...k, t: `למה ${k.t}?` })),
    ...rows("when").map(({ l }): Know => ({ c: "when", g: "מתי מותר", t: `${l[0]}?`, x: l[1], ok: l[2], no: l[3], sides: (["עדות המזרח", "אשכנז", "תימן"] as const).map((n, i): [string, string] => [n, l.slice(4, -2)[i] ?? ""]).filter((s) => s[1]), ref: l.at(-2)!, kw: l.at(-1)! })),
    ...rows("mood").map(({ l }): Know => ({ c: "mood", g: "מצב רוח", t: l[0], words: l[1].split(" "), x: l[2], refs: l[3].split(";"), ref: l[3].split(";")[0], kw: "" })),
    ...rows("situation").map(({ g, l }): Know => ({ c: "do", g, t: l[0], x: "", ref: l[1], kw: "" })),
  ]);
}
export const knowOf = (c: KnowKind) => allKnow().filter((k) => k.c === c);
/** המקור מן הקבצים שבאתר. OC.263.1 = אורח חיים רסג, א */
export function knowSource(ref: string): KitText | null {
  const m = /^OC\.(\d+)\.(\d+)$/.exec(ref);
  if (!m) return ref ? kitText(ref) : null;
  const s = seifText(Number(m[1]), Number(m[2]));
  return s ? { he: `שולחן ערוך, אורח חיים ${toHebrewNumeral(Number(m[1]))}, ${toHebrewNumeral(Number(m[2]))}`, href: `/study/Shulchan_Arukh,_Orach_Chayim.${m[1]}.${m[2]}`, v: [{ n: toHebrewNumeral(Number(m[2])), t: s.bits.map((b) => (b.rema ? `[${b.t}]` : b.t)).join(" ") }] } : null;
}
const STOP = new Set("מה זה זו זאת מהו מהי מי האם של על את עם אני לי לא יש אין כן גם רק אבל או כי אם איך למה מדוע מתי מותר אפשר אסור אוכלים צריך הטעם הסיבה פירוש פירושו המושג אומר אומרים נוהגים עושים היום הזה שלי להיות היה כל בין בשביל".split(" "));
const flat = (s: string) => s.replace(/[\u0591-\u05c7]/g, "").replace(/[־\-]/g, " ").replace(/[^א-ת ]/g, "").replace(/\s+/g, " ").trim();
/** גזירה גסה: אותיות שימוש בהתחלה וסיומות נפוצות */
export const stem = (w: string) => { let s = w; for (let i = 0; i < 2 && s.length > 3; i++) if (/^[והבלכמש]/.test(s)) s = s.slice(1); if (s.length > 4) s = s.replace(/(ים|ות|יה|ית|ה|ת)$/, ""); return s.replace(/ך/g, "כ").replace(/ם/g, "מ").replace(/ן/g, "נ").replace(/ף/g, "פ").replace(/ץ/g, "צ").replace(/וו/g, "ו").replace(/יי/g, "י"); };
/** ראשי תיבות נפוצים בשאלות */
const SHORT: Record<string, string> = { רה: "ראש השנה", יוכ: "יום כיפור", קש: "קריאת שמע", בהמז: "ברכת המזון", חוהמ: "חול המועד", סת: "ספר תורה", בכנ: "בית כנסת", ביהכנ: "בית כנסת", לג: "לג", ביד: "בית דין", עהב: "עולם הבא", לשהר: "לשון הרע", טב: "תשעה באב", יוט: "יום טוב", מוצש: "מוצאי שבת", קבש: "קבלת שבת", נטי: "נטילת ידיים", שע: "שולחן ערוך" };
const long = (q: string) => q.replace(/[א-ת]+["״][א-ת]/g, (w) => SHORT[w.replace(/["״]/g, "")] ?? w);
const words = (s: string) => flat(s).split(" ").filter((w) => w.length > 1 && !STOP.has(w));
const same = (a: string, b: string) => a === b || (a.length > 2 && b.length > 2 && (a.startsWith(b) || b.startsWith(a)) && Math.abs(a.length - b.length) < 2);
/** הערך המתאים ביותר לשאלה, או null. דורש שרוב המילים יתאימו לשני הכיוונים */
export function matchKnow(q0: string): Know | null {
  const q = long(q0), f = flat(q), why = /^(ו)?(למה|מדוע)( |$)|מה (ה)?(טעם|סיבה)/.test(f), when = /(^| )(מתי|מותר|אפשר|אסור|עד מתי)( |$)/.test(f), qs = words(q).map(stem);
  if (!qs.length) return null;
  const feel = /(^| )(אני|מרגיש|מרגישה|קשה|פרק|מזמור|פסוק|תפילה)( |$)/.test(f), raw = f.split(" ");
  if (!why && !when) { const m = knowOf("mood").find((k) => k.words!.some((w) => (w.length > 2 && raw.includes(w)) || raw.includes(k.t)) && (feel || raw.length === 1)); if (m && (feel || !knowOf("concept").some((k) => flat(k.t) === f))) return m; }
  const exact = allKnow().find((k) => k.c === "concept" && flat(k.t) === words(q).join(" "));
  if (exact && !why && !when) return exact;
  let best: Know | null = null, top = 0;
  /* סיבוב שני: מתיר טעות של אות אחת במילה */
  for (const loose of [false, true]) {
  const hit = (a: string, b: string) => same(a, b) || (loose && a.length > 3 && b.length > 3 && editDistance(a, b) === 1);
  for (const k of why ? knowOf("why") : when ? knowOf("when") : knowOf("concept")) {
    const ks = words(k.t).map(stem); if (!ks.length) continue;
    const a = ks.filter((x) => qs.some((y) => hit(x, y))).length / ks.length, b = qs.filter((x) => ks.some((y) => hit(x, y))).length / qs.length, s = Math.min(a, b) * 0.6 + ((a + b) / 2) * 0.4;
    if (s > top) { top = s; best = k; }
  }
  if (top >= (why || when ? 0.55 : 0.8)) return best;
  }
  return null;
}
export interface Nick { g: string; n: string; al: string[]; x: string; ref: string; kw: string }
let nicks: Nick[] | null = null;
export const nicknames = (): Nick[] => (nicks ??= rows("names").map(({ g, l }) => ({ g, n: l[0], al: l[1].split(";"), x: l[2], ref: l[3] ?? "", kw: l[4] ?? "" })));
/** ״מי זה ירובעל״, ״מי היה הנשר הגדול״ או הכינוי לבדו */
export function whoIsNick(q: string): Nick | null {
  const f = flat(q).replace(/^(מי|מהו|מה) (זה |זו |זאת |היה |הייתה |היא |הוא )?/, "").replace(/^(הכינוי|השם) /, ""), asked = /^מי /.test(flat(q));
  return nicknames().find((n) => n.al.some((a) => flat(a) === f) || (asked && flat(n.n) === f)) ?? null;
}
