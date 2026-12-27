import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { localComment } from "./comment-store";
import { kitText, type KitText } from "./kit-text";
import { knowSource } from "./know";
import { heRefFromUrl, toHebrewNumeral } from "./refs";
import { softName } from "./puzzles";
import { stripHtml } from "./text-utils";
/** רשימות עיוניות מ-content/know: שורה לכל ערך, שדות מופרדים ב-|, וכותרת קבוצה ב-#. נבדק ב-npm run check:know */
const mem = new Map<string, { g: string; f: string[] }[]>();
export function sets(name: string): { g: string; f: string[] }[] {
  let l = mem.get(name);
  if (!l) { let g = ""; l = readFileSync(join(process.cwd(), "content", "know", `${name}.txt`), "utf8").split(/\r?\n/).flatMap((s) => { if (s.startsWith("# ")) { g = s.slice(2).trim(); return []; } return s.trim() ? [{ g, f: s.split("|").map((x) => x.trim()) }] : []; }); mem.set(name, l); }
  return l;
}
/** מקור במשנה בלי הקידומת: Berakhot.1.1 */
export const mishnahSource = (ref: string): KitText | null => kitText(`${ref.startsWith("Avot.") ? "Pirkei" : "Mishnah"}_${ref}`);
/** שם קריא: דף גמרא, או פרק והלכה */
export function heRef(ref: string): string { const p = ref.split("."); return p.length > 2 ? `${heRefFromUrl(`${p[0]}.${p[1]}`)}, ${toHebrewNumeral(Number(p[2]))}` : heRefFromUrl(ref); }
const flat = (x: unknown): string => (Array.isArray(x) ? x.map(flat).join(" ") : stripHtml(String(x ?? "")));
/** פירוש שלם על פסוק, מן המאגר המקומי: comment("Rashi", "Genesis.4.8") */
export function comment(who: string, ref: string): string { const [b, c, v] = ref.split("."); return softName(flat(localComment(`${who} on ${b} ${c}:${v}`)).replace(/\s+/g, " ").trim()); }
export interface Step { k: string; he: string; href: string; t?: string; x: string }
export interface Chain { g: string; t: string; steps: Step[] }
/** מן הפסוק אל הפסק: פסוק, משנה, גמרא, רמב״ם ושולחן ערוך */
export function chains(): Chain[] {
  return sets("psak").map(({ g, f }) => {
    const [t, v, m, gem, ram, sa] = f, full = (k: string, s: KitText | null, x = ""): Step[] => (s ? [{ k, he: s.he, href: s.href, t: s.v.map((y) => y.t).join(" "), x }] : []);
    const [gr, , gx] = gem.split("~"), [rr, , rx] = ram.split("~"), [sr, sx] = sa.split("~"), mt = `Mishneh_Torah,_${rr}`, long = sr.replace(/^YD\./, "Shulchan_Arukh,_Yoreh_De'ah.").replace(/^CM\./, "Shulchan_Arukh,_Choshen_Mishpat.");
    return { g, t, steps: [...full("התורה והנביאים", kitText(v)), ...full("המשנה", mishnahSource(m)), { k: "הגמרא", he: heRef(gr), href: `/study/${gr}`, x: gx }, { k: "הרמב״ם", he: heRef(mt), href: `/study/${mt}`, x: rx }, ...(sr.startsWith("OC.") ? full("השולחן ערוך", knowSource(sr), sx) : [{ k: "השולחן ערוך", he: heRef(long), href: `/study/${long}`, x: sx }])] };
  });
}
export interface LandSage { land: string; n: string; from: string; to: string; a: number; b: number; place: string; books: string; x: string }
const yr = (s: string) => (s.startsWith("~") ? `בערך ${s.slice(1)}` : s), num = (s: string) => Number(s.replace("~", ""));
export const landSages = (): LandSage[] => sets("sages-lands").map(({ g, f }) => ({ land: g, n: f[0], from: yr(f[1]), to: yr(f[2]), a: num(f[1]), b: num(f[2]), place: f[3], books: f[4], x: f[5] }));
export interface SageQuote { t: string; he: string; href: string }
/** ציטוט אחד לכל חכם. כל הציטוטים נחתכו מן המקור */
export function sageQuotes(): Map<string, SageQuote> {
  return new Map(sets("quotes").map(({ f: [n, r, t] }) => [n, { t, he: r.startsWith("@") ? r.slice(1) : heRef(r), href: r === "@הקדמה לספר חפץ חיים" ? "/study/Chafetz_Chaim.1" : r.startsWith("@") ? "" : `/study/${r}` }]));
}
/** מוצא קטע לא מנוקד בתוך טקסט מנוקד, ומחזיר אותו כפי שהוא כתוב במקור */
export function cutFrom(src: string, part: string): string | null {
  const at: number[] = []; let b = "";
  for (let i = 0; i < src.length; i++) { const c = src[i] === "\u05be" ? " " : src[i]; if (/[\u0591-\u05c7"'׳״.,:]/.test(c)) continue; if (c === " " && b.endsWith(" ")) continue; b += c; at.push(i); }
  const k = part.replace(/["'׳״.,:]/g, ""), i = b.indexOf(k); if (i < 0) return null;
  let e = at[i + k.length - 1] + 1; while (e < src.length && /[\u0591-\u05bd\u05bf-\u05c7]/.test(src[e])) e++;
  return src.slice(at[i], e);
}
export interface Saying { g: string; t: string; x: string; he: string; href: string }
let said: Saying[] | null = null;
/** 365 פתגמי חז״ל. A1.6 = אבות א, ו: שם הציטוט נחתך מן המקור עם הניקוד */
export function dailySayings(): Saying[] {
  return (said ??= sets("daily-sayings").map(({ g, f: [r, t, x] }) => {
    if (/^A\d/.test(r)) { const s = kitText(`Pirkei_Avot.${r.slice(1)}`); return { g, x, t: (s && cutFrom(s.v[0].t, t)) || t, he: s?.he ?? "אבות", href: s?.href ?? "/avot" }; }
    return { g, x, t, he: heRef(r), href: `/study/${r}` };
  }));
}
export interface MiddaDay { ref: string; step: string }
/** שלושים צעדים למידת החודש: עשרה פסוקים, ושלושה ימים לכל פסוק */
export const middaDays = (month: string): MiddaDay[] => sets("midda-steps").filter((x) => x.g === month).flatMap(({ f: [r, , s] }) => s.split(";").map((step) => ({ ref: r.replace(/^Avot/, "Pirkei_Avot"), step })));
